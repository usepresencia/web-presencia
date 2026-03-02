/**
 * Tabela de atendimentos finalizados aguardando avaliação do profissional.
 * Consome GET /professional/me/pending-client-reviews.
 * Ações: dropdown (dots) com Detalhes do agendamento (mesmo endpoint da agenda) e Responder (modal de respostas/sinal).
 *
 * @module AvaliacoesPendentesTable
 * @author agendaflow.com.br
 */
'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { professionalApi, type PendingClientReviewDTO } from '@/lib/api-client';
import { formatApiDateTimeLong } from '@/app/(protected)/_utils/format-api-date';
import { ClipboardList, MoreHorizontal, CalendarCheck, MessageSquare } from 'lucide-react';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { AppointmentDetailModal } from '@/app/(protected)/agenda/_components/AppointmentDetailModal';
import { ReviewResponseModal } from './ReviewResponseModal';

export function AvaliacoesPendentesTable() {
    const [detailAppointmentId, setDetailAppointmentId] = useState<string | null>(null);
    const [responderRow, setResponderRow] = useState<PendingClientReviewDTO | null>(null);

    const { data: items = [], isLoading } = useQuery({
        queryKey: ['professional', 'pending-client-reviews'],
        queryFn: () => professionalApi.getPendingClientReviews(),
    });

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-lg font-semibold text-foreground">
                    Avaliações pendentes
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Atendimentos finalizados em que você ainda não enviou sinal. Use o menu para ver
                    detalhes ou responder.
                </p>
            </div>

            <div className="rounded-md border border-primary/15">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <p className="text-sm text-muted-foreground">Carregando…</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <ClipboardList className="mb-3 h-12 w-12 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            Nenhum atendimento aguardando avaliação.
                        </p>
                    </div>
                ) : (
                    <div className="w-full overflow-auto">
                        <div className="min-w-[32rem] text-sm">
                            <div
                                className="grid w-full border-b border-primary/15 bg-muted/50"
                                style={{
                                    gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
                                }}
                            >
                                <div className="min-w-0 px-4 py-3 font-medium text-foreground">
                                    Serviço
                                </div>
                                <div className="min-w-0 px-4 py-3 text-center font-medium text-foreground">
                                    Ocorreu
                                </div>
                                <div className="min-w-0 px-4 py-3 text-center font-medium text-foreground">
                                    Cliente
                                </div>
                                <div className="min-w-0 px-4 py-3 text-center font-medium text-foreground">
                                    Ação
                                </div>
                            </div>
                            {items.map((row: PendingClientReviewDTO) => (
                                <div
                                    key={row.appointmentId}
                                    className="grid w-full border-b border-primary/10"
                                    style={{
                                        gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
                                    }}
                                >
                                    <div className="min-w-0 px-4 py-3 text-foreground">
                                        {row.serviceName ?? '—'}
                                    </div>
                                    <div className="min-w-0 px-4 py-3 text-center text-muted-foreground">
                                        {formatApiDateTimeLong(row.date ?? '')}
                                    </div>
                                    <div className="min-w-0 px-4 py-3 text-center text-foreground">
                                        {row.clientName ?? '—'}
                                    </div>
                                    <div className="min-w-0 px-4 py-3 text-center">
                                        <DropdownMenu
                                            options={[
                                                {
                                                    label: 'Detalhes do agendamento',
                                                    onClick: () => setDetailAppointmentId(row.appointmentId),
                                                    Icon: <CalendarCheck className="h-4 w-4" />,
                                                },
                                                {
                                                    label: 'Responder',
                                                    onClick: () => setResponderRow(row),
                                                    Icon: <MessageSquare className="h-4 w-4" />,
                                                },
                                            ]}
                                            triggerSize="icon"
                                            hideChevron
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </DropdownMenu>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <AppointmentDetailModal
                open={detailAppointmentId != null}
                appointmentId={detailAppointmentId}
                onClose={() => setDetailAppointmentId(null)}
                primaryAction={
                    detailAppointmentId
                        ? {
                              label: 'Realizar Avaliação',
                              onClick: () => {
                                  setDetailAppointmentId(null);
                                  const row = items.find(r => r.appointmentId === detailAppointmentId);
                                  if (row) setResponderRow(row);
                              },
                          }
                        : undefined
                }
            />

            <ReviewResponseModal
                open={responderRow != null}
                appointmentId={responderRow?.appointmentId ?? null}
                serviceName={responderRow?.serviceName}
                clientName={responderRow?.clientName}
                onClose={() => setResponderRow(null)}
            />
        </div>
    );
}
