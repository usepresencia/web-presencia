/**
 * Painel de detalhe: estado vazio (instruções + conectar) ou detalhe do calendário selecionado.
 *
 * @module CalendarioDetailPanel
 * @author agendaflow.com.br
 */
'use client';

import type { CalendarConnectionListItem } from '../_hooks/useCalendarioConnections';
import { Button } from '@/lib/ui/button';
import { Calendar } from 'lucide-react';

interface CalendarioDetailPanelProps {
    connections: CalendarConnectionListItem[];
    selectedConnection: CalendarConnectionListItem | null;
    onAddConnection: () => void | Promise<void>;
    isConnecting?: boolean;
}

export function CalendarioDetailPanel({
    connections,
    selectedConnection,
    onAddConnection,
    isConnecting = false,
}: CalendarioDetailPanelProps) {
    if (connections.length === 0) {
        return (
            <div className="flex min-h-0 flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-info-muted">
                        <Calendar className="h-8 w-8 text-info" />
                    </div>
                    <p className="text-center text-muted-foreground">
                        Conecte seu primeiro calendário Google para sincronizar sua
                        agenda e os agendamentos do Presencia.
                    </p>
                    <p className="text-center text-sm text-muted-foreground">
                        Compartilhe seu calendário com o e-mail da Service Account
                        para permitir leitura e criação de eventos.
                    </p>
                    <Button
                        type="button"
                        onClick={onAddConnection}
                        disabled={isConnecting}
                        className="rounded-lg bg-primary-gradient px-6 py-2.5 text-white shadow-sm hover:opacity-90"
                    >
                        {isConnecting ? 'Conectando…' : 'Conectar Google Calendar'}
                    </Button>
                </div>
            </div>
        );
    }

    if (selectedConnection) {
        return (
            <div className="flex min-h-0 flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="px-4 pt-4 pb-0 sm:px-6">
                    <h3 className="text-lg font-semibold text-foreground">
                        Detalhes do calendário
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Informações desta conexão com o Google Calendar.
                    </p>
                    <div className="mt-4 h-px w-[60%] bg-primary/30" aria-hidden />
                </div>
                <div className="px-4 py-6 sm:px-8">
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Nome</p>
                            <p className="text-foreground">{selectedConnection.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Provedor</p>
                            <p className="text-foreground">Google Calendar</p>
                        </div>
                        {selectedConnection.calendarId && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Calendário</p>
                                <p className="text-foreground">{selectedConnection.calendarId}</p>
                            </div>
                        )}
                        {selectedConnection.watchActive !== undefined && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Watch ativo</p>
                                <p className="text-foreground">{selectedConnection.watchActive ? 'Sim' : 'Não'}</p>
                            </div>
                        )}
                        {selectedConnection.watchExpiration && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Expiração do watch</p>
                                <p className="text-foreground">
                                    {new Date(selectedConnection.watchExpiration).toLocaleString('pt-BR')}
                                </p>
                            </div>
                        )}
                        {selectedConnection.isDefault && (
                            <p className="text-sm text-muted-foreground">Calendário padrão</p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">
                    Selecione um calendário ou conecte um novo.
                </p>
            </div>
        </div>
    );
}
