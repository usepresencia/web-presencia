/**
 * Sidebar com lista de calendários conectados e botão para conectar.
 *
 * @module CalendarioSidebar
 * @author agendaflow.com.br
 */
'use client';

import type { CalendarConnectionListItem } from '../_hooks/useCalendarioConnections';
import { Calendar } from 'lucide-react';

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
            <div className="flex flex-shrink-0 flex-col border-b border-border-light bg-card md:hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 shrink-0 text-info" />
                        <h2 className="text-base font-semibold text-foreground">
                            Calendários
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onAddConnection}
                        className="shrink-0 rounded-lg bg-primary-gradient px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:opacity-90"
                    >
                        + Conectar calendário
                    </button>
                </div>
                {connections.length > 0 && (
                    <div className="overflow-x-auto">
                        <div className="flex flex-nowrap gap-2 px-4 pb-3 pt-1">
                            {connections.map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => onSelect(item.id)}
                                    className={`flex min-w-[160px] max-w-[200px] flex-shrink-0 flex-col rounded-lg border p-3 text-left transition-colors ${
                                        selectedId === item.id
                                            ? 'border-accent bg-secondary'
                                            : 'border-border-light bg-muted'
                                    }`}
                                >
                                    <span className="truncate text-sm font-semibold text-foreground">
                                        {item.name}
                                    </span>
                                    <span className="mt-0.5 text-xs text-muted-foreground">
                                        Google Calendar
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop: sidebar vertical */}
            <div className="hidden w-80 flex-shrink-0 border-r border-border-light bg-muted md:block">
                <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Calendar className="h-5 w-5 shrink-0 text-info" />
                        <h2 className="text-lg font-semibold text-foreground">
                            Calendários
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onAddConnection}
                        className="mb-6 w-full rounded-lg bg-primary-gradient px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90"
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
                                        <span className="font-semibold text-foreground">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                                                Padrão
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Google Calendar
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
