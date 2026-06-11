/**
 * Tabela de atendimentos finalizados aguardando avaliação do profissional.
 * Consome GET /professional/me/pending-client-reviews.
 * Ações: dropdown (dots) com Detalhes do agendamento (mesmo endpoint da agenda) e Responder (modal de respostas/sinal).
 *
 * @module AvaliacoesPendentesTable
 * @author agendaflow.com.br
 */
'use client';

import { getPendingClientReviewsAction } from '@/actions/appointments';
import type { PendingClientReviewDTO } from '@/api/appointments';
import { formatApiDateTimeLong } from '@/app/(protected)/_utils/format-api-date';
import { AppointmentDetailModal } from '@/app/(protected)/agenda/_components/AppointmentDetailModal';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, ClipboardList, MessageSquare, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { ReviewResponseModal } from './ReviewResponseModal';

export function AvaliacoesPendentesTable() {
    const [detailAppointmentId, setDetailAppointmentId] = useState<string | null>(null);
    const [responderRow, setResponderRow] = useState<PendingClientReviewDTO | null>(null);

    const { data: items = [], isLoading } = useQuery({
        queryKey: ['professional', 'pending-client-reviews'],
        queryFn: () => getPendingClientReviewsAction(),
    });

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-foreground text-lg font-semibold">Avaliações pendentes</h3>
                <p className="text-muted-foreground mt-1 text-sm">
                    Atendimentos finalizados em que você ainda não enviou sinal. Use o menu para ver
                    detalhes ou responder.
                </p>
            </div>

            <div className="border-primary/15 rounded-md border">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <p className="text-muted-foreground text-sm">Carregando…</p>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <ClipboardList className="text-muted-foreground mb-3 h-12 w-12" />
                        <p className="text-muted-foreground text-sm">
                            Nenhum atendimento aguardando avaliação.
                        </p>
                    </div>
                ) : (
                    <div className="w-full overflow-auto">
                        <div className="min-w-[32rem] text-sm">
                            <div
                                className="border-primary/15 bg-muted/50 grid w-full border-b"
                                style={{
                                    gridTemplateColumns:
                                        'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
                                }}
                            >
                                <div className="text-foreground min-w-0 px-4 py-3 font-medium">
                                    Serviço
                                </div>
                                <div className="text-foreground min-w-0 px-4 py-3 text-center font-medium">
                                    Ocorreu
                                </div>
                                <div className="text-foreground min-w-0 px-4 py-3 text-center font-medium">
                                    Cliente
                                </div>
                                <div className="text-foreground min-w-0 px-4 py-3 text-center font-medium">
                                    Ação
                                </div>
                            </div>
                            {items.map((row: PendingClientReviewDTO) => (
                                <div
                                    key={row.appointmentId}
                                    className="border-primary/10 grid w-full border-b"
                                    style={{
                                        gridTemplateColumns:
                                            'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
                                    }}
                                >
                                    <div className="text-foreground min-w-0 px-4 py-3">
                                        {row.serviceName ?? '—'}
                                    </div>
                                    <div className="text-muted-foreground min-w-0 px-4 py-3 text-center">
                                        {formatApiDateTimeLong(row.date ?? '')}
                                    </div>
                                    <div className="text-foreground min-w-0 px-4 py-3 text-center">
                                        {row.clientName ?? '—'}
                                    </div>
                                    <div className="min-w-0 px-4 py-3 text-center">
                                        <DropdownMenu
                                            options={[
                                                {
                                                    label: 'Detalhes do agendamento',
                                                    onClick: () =>
                                                        setDetailAppointmentId(row.appointmentId),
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
                                  const row = items.find(
                                      r => r.appointmentId === detailAppointmentId,
                                  );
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
