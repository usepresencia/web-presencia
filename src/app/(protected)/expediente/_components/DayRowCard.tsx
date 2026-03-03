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
    onUpdateWindow: (
        dayOfWeek: number,
        windowIndex: number,
        patch: Partial<DayWindow>,
    ) => void;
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
        <div className="rounded-xl border border-primary/15 bg-card shadow-sm">
            <div
                className="flex cursor-pointer flex-col gap-2 p-4 transition-colors hover:bg-muted/30"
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
                    <span className="min-w-0 text-base font-semibold text-foreground">
                        {label}
                    </span>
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
                            <span className="truncate">
                                {open ? 'Aberto' : 'Fechado'}
                            </span>
                        </DropdownMenu>
                    </div>
                </div>
                <span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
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
                    className="border-t border-primary/10 bg-muted/20 p-4"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex flex-col gap-4">
                        {windows.map((win, windowIndex) => (
                            <div
                                key={windowIndex}
                                className="flex flex-wrap items-end gap-2 rounded-lg border border-primary/10 bg-background/50 p-4"
                            >
                                <div className="grid w-full grid-cols-[auto_auto] gap-1 sm:w-auto">
                                    <div className="min-w-0">
                                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                                            Abre
                                        </label>
                                        <input
                                            type="time"
                                            value={win.startTime}
                                            onChange={e =>
                                                onUpdateWindow(
                                                    dayOfWeek,
                                                    windowIndex,
                                                    {
                                                        startTime:
                                                            e.target.value,
                                                    },
                                                )
                                            }
                                            className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <label className="mb-1 block text-xs font-medium text-muted-foreground">
                                            Fecha
                                        </label>
                                        <input
                                            type="time"
                                            value={win.endTime}
                                            onChange={e =>
                                                onUpdateWindow(
                                                    dayOfWeek,
                                                    windowIndex,
                                                    {
                                                        endTime: e.target
                                                            .value,
                                                    },
                                                )
                                            }
                                            className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>
                                {windows.length > 1 ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onRemoveWindow(
                                                dayOfWeek,
                                                windowIndex,
                                            )
                                        }
                                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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
                            className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-primary/10"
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
