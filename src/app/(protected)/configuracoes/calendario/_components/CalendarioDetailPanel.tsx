/**
 * Painel de detalhe: estado vazio (instruções + conectar) ou detalhe do calendário selecionado.
 *
 * @module CalendarioDetailPanel
 * @author agendaflow.com.br
 */
'use client';

import { Button } from '@/lib/ui/button';
import { Calendar } from 'lucide-react';
import type { CalendarConnectionListItem } from '../_hooks/useCalendarioConnections';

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
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border border-l-0 shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <div className="bg-info-muted flex h-14 w-14 items-center justify-center rounded-xl">
                        <Calendar className="text-info h-8 w-8" />
                    </div>
                    <p className="text-muted-foreground text-center">
                        Conecte seu primeiro calendário Google para sincronizar sua agenda e os
                        agendamentos do Presencia.
                    </p>
                    <p className="text-muted-foreground text-center text-sm">
                        Compartilhe seu calendário com o e-mail da Service Account para permitir
                        leitura e criação de eventos.
                    </p>
                    <Button
                        type="button"
                        onClick={onAddConnection}
                        disabled={isConnecting}
                        className="bg-primary-gradient text-primary-foreground rounded-lg px-6 py-2.5 shadow-sm hover:opacity-90"
                    >
                        {isConnecting ? 'Conectando…' : 'Conectar Google Calendar'}
                    </Button>
                </div>
            </div>
        );
    }

    if (selectedConnection) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border border-l-0 shadow-sm">
                <div className="px-4 pt-4 pb-0 sm:px-6">
                    <h3 className="text-foreground text-lg font-semibold">
                        Detalhes do calendário
                    </h3>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Informações desta conexão com o Google Calendar.
                    </p>
                    <div className="bg-primary/30 mt-4 h-px w-[60%]" aria-hidden />
                </div>
                <div className="px-4 py-6 sm:px-8">
                    <div className="space-y-4">
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Nome</p>
                            <p className="text-foreground">{selectedConnection.name}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Provedor</p>
                            <p className="text-foreground">Google Calendar</p>
                        </div>
                        {selectedConnection.calendarId && (
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Calendário
                                </p>
                                <p className="text-foreground">{selectedConnection.calendarId}</p>
                            </div>
                        )}
                        {selectedConnection.watchActive !== undefined && (
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Watch ativo
                                </p>
                                <p className="text-foreground">
                                    {selectedConnection.watchActive ? 'Sim' : 'Não'}
                                </p>
                            </div>
                        )}
                        {selectedConnection.watchExpiration && (
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Expiração do watch
                                </p>
                                <p className="text-foreground">
                                    {new Date(selectedConnection.watchExpiration).toLocaleString(
                                        'pt-BR',
                                    )}
                                </p>
                            </div>
                        )}
                        {selectedConnection.isDefault && (
                            <p className="text-muted-foreground text-sm">Calendário padrão</p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border border-l-0 shadow-sm">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">Selecione um calendário ou conecte um novo.</p>
            </div>
        </div>
    );
}
