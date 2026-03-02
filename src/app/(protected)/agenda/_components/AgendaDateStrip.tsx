/**
 * Faixa de navegação por dias da semana para seleção de data na agenda.
 *
 * @module AgendaDateStrip
 * @author agendaflow.com.br
 */
'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toDateOnlyString, WEEKDAY_LABELS } from '../_utils/agenda';

interface AgendaDateStripProps {
    weekDays: Date[];
    selectedDate: Date;
    onSelectDate: (date: Date) => void;
    onPrev: () => void;
    onNext: () => void;
}

function isSameDay(a: Date, b: Date): boolean {
    return toDateOnlyString(a) === toDateOnlyString(b);
}

export function AgendaDateStrip({
    weekDays,
    selectedDate,
    onSelectDate,
    onPrev,
    onNext,
}: AgendaDateStripProps) {
    return (
        <div className="border-primary/15 bg-card flex min-w-0 items-center gap-1 rounded-xl border px-2 py-3 shadow-sm sm:gap-2 sm:px-4">
            <button
                type="button"
                onClick={onPrev}
                className="text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 rounded-lg p-2 transition-colors"
                aria-label="Semana anterior"
            >
                <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 flex-1 gap-0.5 sm:gap-1">
                {weekDays.map(day => {
                    const selected = isSameDay(day, selectedDate);
                    const weekdayLabel = WEEKDAY_LABELS[day.getDay()];
                    const dayNum = day.getDate();
                    return (
                        <button
                            key={day.getTime()}
                            type="button"
                            onClick={() => onSelectDate(day)}
                            className={`min-w-0 flex-1 rounded-lg px-1 py-1.5 text-center transition-colors sm:px-3 sm:py-2 ${
                                selected
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                        >
                            <div className="truncate text-[10px] font-medium uppercase sm:text-xs">
                                {weekdayLabel}
                            </div>
                            <div className="text-sm font-semibold sm:text-lg">{dayNum}</div>
                        </button>
                    );
                })}
            </div>
            <button
                type="button"
                onClick={onNext}
                className="text-muted-foreground hover:bg-muted hover:text-foreground shrink-0 rounded-lg p-2 transition-colors"
                aria-label="Próxima semana"
            >
                <ChevronRight className="h-5 w-5" />
            </button>
        </div>
    );
}
