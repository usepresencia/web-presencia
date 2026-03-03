/**
 * Modal de detalhes do agendamento: foto do contato, stage, data/hora, serviço/valor e botão Cancelar.
 *
 * @module AppointmentDetailModal
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import {
    professionalApi,
    type ProfessionalAppointmentDTO,
} from '@/lib/api-client';
import { formatApiTime, formatApiDateLong } from '@/app/(protected)/_utils/format-api-date';
import { STAGE_LABELS } from '@/app/(protected)/contatos/_utils/constants';
import type { ProfessionalContactStage } from '@/lib/api-client';
import { Calendar, MapPin, Heart, Scissors, XCircle, X } from 'lucide-react';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { showToast } from '@/lib/errors/handler';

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
        queryFn: () => professionalApi.getAppointmentById(appointmentId!),
        enabled: open && !!appointmentId,
    });

    const cancelMutation = useMutation({
        mutationFn: () => professionalApi.cancelAppointment(appointmentId!),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'appointments'] });
            showToast({
                title: 'Agendamento cancelado.',
                message: '',
                variant: 'success',
            });
            onClose();
        },
        onError: (err: { message?: string }) => {
            showToast({
                title: 'Erro ao cancelar.',
                message: err?.message ?? '',
                variant: 'error',
            });
        },
    });

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-detail-title"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-lg"
                onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Fechar"
                >
                    <X className="h-5 w-5" />
                </button>

                {isLoading ? (
                    <div className="h-64 animate-pulse rounded-2xl bg-muted/30 p-4" />
                ) : isError || !appointment ? (
                    <div className="space-y-4 p-6">
                        <p id="appointment-detail-title" className="text-destructive">
                            {error instanceof Error ? error.message : 'Agendamento não encontrado.'}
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
            </div>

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
                    await cancelMutation.mutateAsync();
                }}
            />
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
    const displayName =
        appointment.clientName ?? appointment.contactName ?? 'Cliente';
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
            <div className="relative border-b border-primary/10 bg-gradient-to-b from-primary/5 to-transparent pt-8 pb-4">
                <div className="flex flex-col items-center px-4">
                    <div className="relative -mt-2 flex h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-card bg-muted shadow-md">
                        {avatarUrl ? (
                            <Image
                                src={avatarUrl}
                                alt={displayName}
                                fill
                                className="object-cover"
                                sizes="80px"
                            />
                        ) : (
                            <span className="flex h-full w-full items-center justify-center text-2xl font-semibold text-primary">
                                {getInitials(displayName)}
                            </span>
                        )}
                    </div>
                    <h2 id="appointment-detail-title" className="mt-3 text-xl font-bold text-foreground">
                        {displayName}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Heart className="h-4 w-4 text-primary/70" />
                        {stageLabel(stage)}
                    </p>
                </div>
            </div>

            <div className="space-y-4 p-4">
                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                    <span>
                        {formatApiTime(dateTime)}, {formatApiDateLong(dateTime)}
                    </span>
                </div>
                {address?.trim() ? (
                    <div className="flex items-start gap-3 text-sm text-muted-foreground">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                        <span>{address.trim()}</span>
                    </div>
                ) : null}
                <div className="border-t border-primary/10 pt-3 text-sm">
                    <p className="flex items-center gap-2 font-medium text-foreground">
                        <Scissors className="h-4 w-4 shrink-0 text-primary/70" />
                        {serviceName} · {formatPrice(priceCents)}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                        {appointment.notes?.trim() || '—'}
                    </p>
                </div>
            </div>

            <div className="border-t border-primary/10 p-4">
                {primaryAction ? (
                    <Button
                        className="w-full"
                        onClick={primaryAction.onClick}
                    >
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
