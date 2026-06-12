/**
 * Sidebar com lista de calendários conectados e botão para conectar.
 *
 * @module CalendarioSidebar
 * @author agendaflow.com.br
 */
'use client';

import { Calendar } from 'lucide-react';
import type { CalendarConnectionListItem } from '../_hooks/useCalendarioConnections';

interface CalendarioSidebarProps {
    connections: CalendarConnectionListItem[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onAddConnection: () => void;
}

export function CalendarioSidebar({
    connections,
    selectedId,
    onSelect,
    onAddConnection,
}: CalendarioSidebarProps) {
    return (
        <>
            {/* Mobile: faixa horizontal */}
            <div className="border-border-light bg-card flex shrink-0 flex-col border-b md:hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <Calendar className="text-info h-5 w-5 shrink-0" />
                        <h2 className="text-foreground text-base font-semibold">Calendários</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onAddConnection}
                        className="bg-primary-gradient text-primary-foreground shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium shadow-sm hover:opacity-90"
                    >
                        + Conectar calendário
                    </button>
                </div>
                {connections.length > 0 && (
                    <div className="overflow-x-auto">
                        <div className="flex flex-nowrap gap-2 px-4 pt-1 pb-3">
                            {connections.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onSelect(item.id)}
                                    className={`flex max-w-50 min-w-40 shrink-0 flex-col rounded-lg border p-3 text-left transition-colors ${
                                        selectedId === item.id
                                            ? 'border-accent bg-secondary'
                                            : 'border-border-light bg-muted'
                                    }`}
                                >
                                    <span className="text-foreground truncate text-sm font-semibold">
                                        {item.name}
                                    </span>
                                    <span className="text-muted-foreground mt-0.5 text-xs">
                                        Google Calendar
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop: sidebar vertical */}
            <div className="border-border-light bg-muted hidden w-80 shrink-0 border-r md:block">
                <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Calendar className="text-info h-5 w-5 shrink-0" />
                        <h2 className="text-foreground text-lg font-semibold">Calendários</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onAddConnection}
                        className="bg-primary-gradient text-primary-foreground mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium shadow-sm hover:opacity-90"
                    >
                        + Conectar Google Calendar
                    </button>

                    {connections.length > 0 && (
                        <div className="space-y-2">
                            {connections.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onSelect(item.id)}
                                    className={`w-full rounded-lg border p-4 text-left transition-colors ${
                                        selectedId === item.id
                                            ? 'border-accent bg-secondary'
                                            : 'border-border-light bg-muted hover:bg-muted'
                                    }`}
                                >
                                    <div className="mb-1 flex items-center gap-2">
                                        <span className="text-foreground font-semibold">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="bg-muted text-foreground rounded-full px-2 py-0.5 text-xs font-medium">
                                                Padrão
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-muted-foreground text-xs">Google Calendar</p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
