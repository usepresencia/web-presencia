/**
 * Painel de detalhe de Notificações: mesmo layout do painel de WhatsApp/Calendário
 * (cabeçalho + conteúdo), sem collapse e sem card englobando.
 *
 * @module NotificacoesDetailPanel
 * @author presencia.com.br
 */
'use client';

import { Bell, Calendar } from 'lucide-react';
import { useState } from 'react';
import { NotificationToggle } from './NotificationToggle';

export function NotificacoesDetailPanel() {
    const [reminderEnabled, setReminderEnabled] = useState(true);
    const [statusChangeEnabled, setStatusChangeEnabled] = useState(true);

    return (
        <>
            <div className="px-4 pt-4 pb-0 sm:px-6">
                <h3 className="text-foreground text-lg font-semibold">
                    Configurações de Notificação
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                    Configure como você recebe lembretes e notificações
                </p>
                <div
                    className="from-primary/80 mt-4 h-px w-[60%] bg-linear-to-r to-transparent"
                    aria-hidden
                />
            </div>
            <div className="px-4 py-6 sm:px-8">
                <div className="space-y-4">
                    <div className="border-accent/10 bg-card flex items-center justify-between rounded-lg border p-4 shadow-sm">
                        <div className="flex items-start gap-4">
                            <div className="bg-info-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                                <Calendar className="text-info h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-foreground text-base font-semibold">
                                    Lembretes de Confirmação de Evento
                                </h4>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    Enviar lembretes para confirmar eventos próximos
                                </p>
                            </div>
                        </div>
                        <NotificationToggle
                            enabled={reminderEnabled}
                            onToggle={() => setReminderEnabled(v => !v)}
                        />
                    </div>

                    <div className="border-accent/10 bg-card flex items-center justify-between rounded-lg border p-4 shadow-sm">
                        <div className="flex items-start gap-4">
                            <div className="bg-success-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                                <Bell className="text-success h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-foreground text-base font-semibold">
                                    Mudanças de Status de Evento
                                </h4>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    Receba atualizações quando o status do evento mudar
                                </p>
                            </div>
                        </div>
                        <NotificationToggle
                            enabled={statusChangeEnabled}
                            onToggle={() => setStatusChangeEnabled(v => !v)}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
