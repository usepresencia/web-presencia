/**
 * Card expansível para configurar janelas de expediente de um dia da semana.
 *
 * @module DayRowCard
 * @author agendaflow.com.br
 */
'use client';

import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Clock, Plus, Trash2 } from 'lucide-react';
import type { DayWindow } from '../_utils/availability';

interface DayRowCardProps {
    dayOfWeek: number;
    label: string;
    windows: DayWindow[];
    open: boolean;
    summary: string;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onOpenClosedChange: (open: boolean) => void;
    onUpdateWindow: (dayOfWeek: number, windowIndex: number, patch: Partial<DayWindow>) => void;
    onAddWindow: (dayOfWeek: number) => void;
    onRemoveWindow: (dayOfWeek: number, windowIndex: number) => void;
}

export function DayRowCard({
    dayOfWeek,
    label,
    windows,
    open,
    summary,
    isExpanded,
    onToggleExpand,
    onOpenClosedChange,
    onUpdateWindow,
    onAddWindow,
    onRemoveWindow,
}: DayRowCardProps) {
    return (
        <div className="border-primary/15 bg-card rounded-xl border shadow-sm">
            <div
                className="hover:bg-muted/30 flex cursor-pointer flex-col gap-2 p-4 transition-colors"
                onClick={onToggleExpand}
                role="button"
                tabIndex={0}
                onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onToggleExpand();
                    }
                }}
            >
                <div className="flex items-center gap-3">
                    <span className="text-foreground min-w-0 text-base font-semibold">{label}</span>
                    <div
                        className="ml-auto flex shrink-0"
                        onClick={e => e.stopPropagation()}
                        onKeyDown={e => e.stopPropagation()}
                    >
                        <DropdownMenu
                            triggerSize="default"
                            triggerClassName="min-w-[120px] rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                            options={[
                                {
                                    label: 'Aberto',
                                    onClick: () => onOpenClosedChange(true),
                                },
                                {
                                    label: 'Fechado',
                                    onClick: () => onOpenClosedChange(false),
                                },
                            ]}
                        >
                            <span className="truncate">{open ? 'Aberto' : 'Fechado'}</span>
                        </DropdownMenu>
                    </div>
                </div>
                <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-sm">
                    {open && summary ? (
                        <>
                            <Clock className="h-4 w-4 shrink-0" />
                            {summary}
                        </>
                    ) : null}
                </span>
            </div>

            {isExpanded && (
                <div
                    className="border-primary/10 bg-muted/20 border-t p-4"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex flex-col gap-4">
                        {windows.map((win, windowIndex) => (
                            <div
                                key={windowIndex}
                                className="border-primary/10 bg-background/50 flex flex-wrap items-end gap-2 rounded-lg border p-4"
                            >
                                <div className="grid w-full grid-cols-[auto_auto] gap-1 sm:w-auto">
                                    <div className="min-w-0">
                                        <label className="text-muted-foreground mb-1 block text-xs font-medium">
                                            Abre
                                        </label>
                                        <input
                                            type="time"
                                            value={win.startTime}
                                            onChange={e =>
                                                onUpdateWindow(dayOfWeek, windowIndex, {
                                                    startTime: e.target.value,
                                                })
                                            }
                                            className="border-input bg-background text-foreground focus:border-primary focus:ring-primary/20 w-full min-w-0 rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <label className="text-muted-foreground mb-1 block text-xs font-medium">
                                            Fecha
                                        </label>
                                        <input
                                            type="time"
                                            value={win.endTime}
                                            onChange={e =>
                                                onUpdateWindow(dayOfWeek, windowIndex, {
                                                    endTime: e.target.value,
                                                })
                                            }
                                            className="border-input bg-background text-foreground focus:border-primary focus:ring-primary/20 w-full min-w-0 rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                                        />
                                    </div>
                                </div>
                                {windows.length > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() => onRemoveWindow(dayOfWeek, windowIndex)}
                                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2 transition-colors"
                                        title="Remover janela"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                ) : null}
                            </div>
                        ))}
                    </div>
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={() => onAddWindow(dayOfWeek)}
                            className="border-primary/20 bg-card text-foreground hover:bg-primary/10 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
                        >
                            <Plus className="h-4 w-4" />
                            Adicionar expediente
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
