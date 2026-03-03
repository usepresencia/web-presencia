/**
 * Painel de detalhe de Notificações: mesmo layout do painel de WhatsApp/Calendário
 * (cabeçalho + conteúdo), sem collapse e sem card englobando.
 *
 * @module NotificacoesDetailPanel
 * @author agendaflow.com.br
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
                <h3 className="text-lg font-semibold text-foreground">
                    Configurações de Notificação
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Configure como você recebe lembretes e notificações
                </p>
                <div className="mt-4 h-px w-[60%] bg-primary/30" aria-hidden />
            </div>
            <div className="px-4 py-6 sm:px-8">
                <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-lg border border-primary/10 bg-background/50 p-4">
                        <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info-muted">
                                <Calendar className="h-5 w-5 text-info" />
                            </div>
                            <div>
                                <h4 className="text-base font-semibold text-foreground">
                                    Lembretes de Confirmação de Evento
                                </h4>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Enviar lembretes para confirmar eventos próximos
                                </p>
                            </div>
                        </div>
                        <NotificationToggle
                            enabled={reminderEnabled}
                            onToggle={() => setReminderEnabled(v => !v)}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-primary/10 bg-background/50 p-4">
                        <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success-muted">
                                <Bell className="h-5 w-5 text-success" />
                            </div>
                            <div>
                                <h4 className="text-base font-semibold text-foreground">
                                    Mudanças de Status de Evento
                                </h4>
                                <p className="mt-1 text-sm text-muted-foreground">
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
