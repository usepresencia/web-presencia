/**
 * Modal de detalhes do agendamento: foto do contato, stage, data/hora, serviço/valor e botão Cancelar.
 *
 * @module AppointmentDetailModal
 * @author presencia.com.br
 */
'use client';

import { cancelAppointmentAction, getAppointmentByIdAction } from '@/actions/appointments';
import type { ProfessionalAppointmentDTO } from '@/api/appointments';
import type { ProfessionalContactStage } from '@/api/contacts';
import { formatApiDateLong, formatApiTime } from '@/app/(protected)/_utils/format-api-date';
import { STAGE_LABELS } from '@/app/(protected)/contatos/_utils/constants';
import { normalizeErrorMessage, showToast } from '@/lib/errors/handler';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Heart, MapPin, Scissors, X, XCircle } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

function getInitials(name: string | null | undefined): string {
    if (!name || !name.trim()) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        const first = parts[0][0] ?? '';
        const last = parts[parts.length - 1][0] ?? '';
        return (first + last).toUpperCase().slice(0, 2);
    }
    return (name[0] ?? '?').toUpperCase().slice(0, 2);
}

function formatPrice(priceCents: number | null | undefined): string {
    if (priceCents == null) return '—';
    return `R$ ${(priceCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function stageLabel(stage: string | null | undefined): string {
    if (!stage) return '—';
    return STAGE_LABELS[stage as ProfessionalContactStage] ?? stage;
}

interface AppointmentDetailModalProps {
    open: boolean;
    appointmentId: string | null;
    onClose: () => void;
    /** Se definido, substitui o botão de cancelar por este (ex.: "Realizar Avaliação"). */
    primaryAction?: { label: string; onClick: () => void };
}

export function AppointmentDetailModal({
    open,
    appointmentId,
    onClose,
    primaryAction,
}: AppointmentDetailModalProps) {
    const queryClient = useQueryClient();
    const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

    const {
        data: appointment,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ['professional', 'appointments', appointmentId],
        queryFn: () => getAppointmentByIdAction(appointmentId!),
        enabled: open && !!appointmentId,
    });

    // O id vai como variável da mutação: o TanStack troca a mutationFn de uma mutação
    // pendente a cada render, e o closure passaria a ver o appointmentId já zerado.
    const cancelMutation = useMutation({
        mutationFn: (id: string) => cancelAppointmentAction(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'appointments'] });
            showToast({
                title: 'Agendamento cancelado.',
                message: '',
                variant: 'success',
            });
            onClose();
        },
        onError: err => {
            showToast({
                title: 'Erro ao cancelar.',
                message: normalizeErrorMessage(err),
                variant: 'error',
            });
        },
    });

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-110 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-detail-title"
            onClick={onClose}
        >
            <div
                className="border-primary/15 bg-card relative w-full max-w-lg overflow-hidden rounded-2xl border shadow-lg"
                onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-3 right-3 z-10 rounded-lg p-1.5 transition-colors"
                    aria-label="Fechar"
                >
                    <X className="h-5 w-5" />
                </button>

                {isLoading ? (
                    <div className="bg-muted/30 h-64 animate-pulse rounded-2xl p-4" />
                ) : isError || !appointment ? (
                    <div className="space-y-4 p-6">
                        <p id="appointment-detail-title" className="text-destructive">
                            {error ? normalizeErrorMessage(error) : 'Agendamento não encontrado.'}
                        </p>
                        <Button variant="outline" onClick={onClose}>
                            Fechar
                        </Button>
                    </div>
                ) : (
                    <AppointmentDetailCard
                        appointment={appointment}
                        onCancel={() => setConfirmCancelOpen(true)}
                        isCancelling={cancelMutation.isPending}
                        primaryAction={primaryAction}
                    />
                )}

                {/* Dentro do card: eventos do portal sobem pela árvore React, e fora dele o
                    clique em "Sim, cancelar" chegaria ao backdrop e fecharia o modal. */}
                <ConfirmationDialog
                    open={confirmCancelOpen}
                    onOpenChange={setConfirmCancelOpen}
                    title="Cancelar agendamento?"
                    description="Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita."
                    confirmLabel="Sim, cancelar"
                    cancelLabel="Manter"
                    variant="destructive"
                    icon={<XCircle className="h-4 w-4" />}
                    onConfirm={async () => {
                        if (!appointmentId) return;
                        await cancelMutation.mutateAsync(appointmentId);
                    }}
                />
            </div>
        </div>
    );
}

interface AppointmentDetailCardProps {
    appointment: ProfessionalAppointmentDTO;
    onCancel: () => void;
    isCancelling: boolean;
    primaryAction?: { label: string; onClick: () => void };
}

function AppointmentDetailCard({
    appointment,
    onCancel,
    isCancelling,
    primaryAction,
}: AppointmentDetailCardProps) {
    const displayName = appointment.clientName ?? appointment.contactName ?? 'Cliente';
    const serviceName = appointment.serviceName ?? 'Serviço';
    const avatarUrl = appointment.contactAvatarUrl;
    const stage = appointment.contactStage;
    const dateTime = appointment.dateTime;
    const address = appointment.addressSnapshot;
    const priceCents =
        appointment.priceCents ??
        (appointment.price != null ? Math.round((appointment.price as number) * 100) : null);

    return (
        <>
            <div className="border-primary/10 from-primary/5 relative border-b bg-linear-to-b to-transparent pt-8 pb-4">
                <div className="flex flex-col items-center px-4">
                    <div className="border-card bg-muted relative -mt-2 flex h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 shadow-md">
                        {avatarUrl ? (
                            <Image
                                src={avatarUrl}
                                alt={displayName}
                                fill
                                className="object-cover"
                                sizes="80px"
                            />
                        ) : (
                            <span className="text-primary flex h-full w-full items-center justify-center text-2xl font-semibold">
                                {getInitials(displayName)}
                            </span>
                        )}
                    </div>
                    <h2
                        id="appointment-detail-title"
                        className="text-foreground mt-3 text-xl font-bold"
                    >
                        {displayName}
                    </h2>
                    <p className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
                        <Heart className="text-primary/70 h-4 w-4" />
                        {stageLabel(stage)}
                    </p>
                </div>
            </div>

            <div className="space-y-4 p-4">
                <div className="text-muted-foreground flex items-start gap-3 text-sm">
                    <Calendar className="text-primary/70 mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        {formatApiTime(dateTime)}, {formatApiDateLong(dateTime)}
                    </span>
                </div>
                {address?.trim() ? (
                    <div className="text-muted-foreground flex items-start gap-3 text-sm">
                        <MapPin className="text-primary/70 mt-0.5 h-4 w-4 shrink-0" />
                        <span>{address.trim()}</span>
                    </div>
                ) : null}
                <div className="border-primary/10 border-t pt-3 text-sm">
                    <p className="text-foreground flex items-center gap-2 font-medium">
                        <Scissors className="text-primary/70 h-4 w-4 shrink-0" />
                        {serviceName} · {formatPrice(priceCents)}
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                        {appointment.notes?.trim() || '—'}
                    </p>
                </div>
            </div>

            <div className="border-primary/10 border-t p-4">
                {primaryAction ? (
                    <Button className="w-full" onClick={primaryAction.onClick}>
                        {primaryAction.label}
                    </Button>
                ) : (
                    <Button
                        variant="destructive"
                        className="w-full"
                        onClick={onCancel}
                        disabled={
                            isCancelling ||
                            appointment.status === 'cancelled' ||
                            appointment.status === 'finalized'
                        }
                    >
                        <XCircle className="mr-2 h-4 w-4" />
                        {isCancelling ? 'Cancelando…' : 'Cancelar agendamento'}
                    </Button>
                )}
            </div>
        </>
    );
}
