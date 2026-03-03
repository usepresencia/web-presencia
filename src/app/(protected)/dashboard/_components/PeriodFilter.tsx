/**
 * Filtro de período do dashboard (hoje, 7 dias, 15 dias ou personalizado).
 *
 * @module PeriodFilter
 * @author agendaflow.com.br
 */
'use client';

import { useDashboardPeriod } from '../_context/DashboardPeriodContext';
import { format } from 'date-fns';
import { Calendar } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { DayPicker, rangeIncludesDate, type DateRange } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';

export type PeriodOption = 'today' | '7days' | '15days' | 'custom';

const PERIOD_LABELS: Record<PeriodOption, string> = {
    today: 'Hoje',
    '7days': '7 dias',
    '15days': '15 dias',
    custom: 'Personalizado',
};

export function PeriodFilter() {
    const {
        period,
        setPeriod,
        customStart,
        customEnd,
        setCustomStart,
        setCustomEnd,
        isCustomOpen,
        setIsCustomOpen,
        periodDisplayLabel,
    } = useDashboardPeriod();

    const today = new Date();
    const formatDateForInput = (d: Date) => d.toISOString().slice(0, 10);

    const [draftStart, setDraftStart] = useState('');
    const [draftEnd, setDraftEnd] = useState('');
    const [hoveredDay, setHoveredDay] = useState<Date | null>(null);

    const handleCustomClick = () => {
        if (!isCustomOpen) {
            setHoveredDay(null);
            if (period === 'custom' && customStart && customEnd) {
                setDraftStart(customStart);
                setDraftEnd(customEnd);
            } else {
                setDraftStart(formatDateForInput(today));
                setDraftEnd('');
            }
        }
        setIsCustomOpen(!isCustomOpen);
    };

    const draftRange: DateRange | undefined = useMemo(() => {
        if (!draftStart) return undefined;
        const from = new Date(draftStart + 'T12:00:00');
        if (!draftEnd) return { from };
        const to = new Date(draftEnd + 'T12:00:00');
        return { from, to };
    }, [draftStart, draftEnd]);

    /** Preview visual do hover: só ativo quando apenas o início está selecionado. */
    const previewRange: DateRange | undefined = useMemo(() => {
        if (!draftRange?.from || draftRange.to || !hoveredDay) return undefined;
        const fromStr = format(draftRange.from, 'yyyy-MM-dd');
        const toStr = format(hoveredDay, 'yyyy-MM-dd');
        const from = new Date(Math.min(+draftRange.from, +hoveredDay));
        const to = new Date(Math.max(+draftRange.from, +hoveredDay));
        if (fromStr === toStr) return undefined;
        return { from, to };
    }, [draftRange, hoveredDay]);

    /** Clique num dia: sem draftStart ou com range completo → inicia nova seleção; com start sem end → completa. */
    const handleDayClick = useCallback(
        (day: Date, modifiers: Record<string, boolean>) => {
            if (modifiers.disabled || modifiers.hidden) return;
            const dayStr = format(day, 'yyyy-MM-dd');

            if (!draftStart || draftEnd) {
                setDraftStart(dayStr);
                setDraftEnd('');
            } else {
                const [start, end] =
                    dayStr < draftStart
                        ? [dayStr, draftStart]
                        : [draftStart, dayStr];
                setDraftStart(start);
                setDraftEnd(end);
            }
        },
        [draftStart, draftEnd],
    );

    const isPeriodValid = !!(
        draftStart &&
        draftEnd &&
        draftStart <= draftEnd
    );

    const handleApplyCustom = () => {
        if (isPeriodValid) {
            setCustomStart(draftStart);
            setCustomEnd(draftEnd);
            setPeriod('custom');
            setIsCustomOpen(false);
        }
    };

    const customLabel =
        period === 'custom' && customStart && customEnd
            ? periodDisplayLabel
            : PERIOD_LABELS.custom;

    return (
        <div className="relative flex flex-wrap items-center justify-end gap-3">
            <span className="text-sm font-medium text-muted-foreground">
                Período:
            </span>
            <div className="flex flex-wrap items-center gap-2">
                {(['today', '7days', '15days'] as const).map(option => {
                    const isActive = period === option && !isCustomOpen;
                    const label = PERIOD_LABELS[option];

                    return (
                        <button
                            key={option}
                            type="button"
                            onClick={() => setPeriod(option)}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                isActive
                                    ? 'bg-primary-gradient text-primary-foreground shadow-sm'
                                    : 'border border-input bg-card text-foreground hover:bg-muted'
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}

                <div className="relative">
                    <button
                        type="button"
                        onClick={handleCustomClick}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                            period === 'custom'
                                ? 'bg-primary-gradient text-primary-foreground shadow-sm'
                                : 'border border-input bg-card text-foreground hover:bg-muted'
                        }`}
                    >
                        <Calendar
                            className="h-4 w-4 shrink-0"
                            aria-hidden
                        />
                        {customLabel}
                    </button>

                    {isCustomOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                aria-hidden
                                onClick={() => setIsCustomOpen(false)}
                            />
                            <div className="absolute right-0 top-full z-20 mt-2 rounded-lg border border-input bg-card p-4 shadow-lg">
                                <div
                                    className="rdp-root"
                                    onMouseLeave={() => setHoveredDay(null)}
                                >
                                    <DayPicker
                                        modifiers={{
                                            selected: draftRange ?? false,
                                            range_start: draftRange?.from ?? false,
                                            range_end: draftRange?.to ?? false,
                                            range_middle: (day: Date) =>
                                                draftRange?.from && draftRange.to
                                                    ? rangeIncludesDate(draftRange, day, true)
                                                    : false,
                                            hover_middle: (day: Date) =>
                                                previewRange
                                                    ? rangeIncludesDate(previewRange, day, true)
                                                    : false,
                                            hover_end: previewRange?.to ?? false,
                                        }}
                                        modifiersClassNames={{
                                            hover_middle: 'rdp-hover-middle',
                                            hover_end: 'rdp-hover-end',
                                        }}
                                        onDayClick={handleDayClick}
                                        onDayMouseEnter={day => setHoveredDay(day)}
                                        locale={ptBR}
                                        defaultMonth={
                                            draftRange?.from ??
                                            new Date()
                                        }
                                        numberOfMonths={1}
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsCustomOpen(false)
                                        }
                                        className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleApplyCustom}
                                        disabled={!isPeriodValid}
                                        className="rounded-lg bg-primary-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50"
                                    >
                                        Aplicar
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
