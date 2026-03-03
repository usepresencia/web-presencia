/**
 * Contexto que gerencia o período selecionado no dashboard (hoje, 7 dias, 15 dias, customizado).
 *
 * @module DashboardPeriodContext
 * @author agendaflow.com.br
 */
'use client';

import type { PeriodOption } from '../_components/PeriodFilter';
import {
    differenceInCalendarDays,
    differenceInMonths,
    format,
    isSameDay,
    startOfDay,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { createContext, useContext, useMemo, useState } from 'react';

/**
 * Retorna a data no fuso local como yyyy-MM-dd (para comparar período de um único dia).
 */
function toDateOnlyLocal(iso: string): string {
    return format(new Date(iso), 'yyyy-MM-dd');
}

/**
 * Interpreta string ISO ou yyyy-MM-dd como Date ao meio-dia local (evita virada de dia por UTC).
 */
function parseDate(iso: string): Date {
    return new Date(iso.slice(0, 10) + 'T12:00:00');
}

/**
 * Rótulo de exibição do período: Hoje/Amanhã/Ontem + data, Na semana passada, etc.
 */
export function getPeriodDisplayLabel(
    period: PeriodOption,
    dateFrom: string,
    dateTo: string,
): string {
    const from = parseDate(dateFrom);
    const to = parseDate(dateTo);
    const today = startOfDay(new Date());

    const fromOnly = toDateOnlyLocal(dateFrom);
    const toOnly = toDateOnlyLocal(dateTo);
    const isSingleDay = fromOnly === toOnly;

    if (isSingleDay) {
        const weekday = format(from, 'EEEE', { locale: ptBR });
        const dayMonth = format(from, "dd 'de' MMMM", { locale: ptBR });
        if (isSameDay(from, today)) {
            return `Hoje, ${weekday}, ${dayMonth}`;
        }
        const daysDiff = differenceInCalendarDays(from, today);
        if (daysDiff === 1) {
            return `Amanhã, ${weekday}, ${dayMonth}`;
        }
        if (daysDiff === -1) {
            return `Ontem, ${weekday}, ${dayMonth}`;
        }
        return `${weekday}, ${dayMonth}`;
    }

    if (period === '7days') {
        return 'Na semana passada';
    }
    if (period === '15days') {
        return 'Nos últimos 15 dias';
    }

    if (period === 'custom') {
        const todayOnly = format(today, 'yyyy-MM-dd');
        const fromStr = fromOnly;
        const toStr = toOnly;

        const daysFromToday = differenceInCalendarDays(from, today);
        const daysToToday = differenceInCalendarDays(to, today);

        const fromMonth = from.getMonth();
        const toMonth = to.getMonth();
        const todayMonth = today.getMonth();
        const todayYear = today.getFullYear();
        const sameMonthYear =
            from.getMonth() === to.getMonth() &&
            from.getFullYear() === to.getFullYear();
        const dayCount = differenceInCalendarDays(to, from) + 1;

        // Este mês: 16–31 dias contidos no mês atual
        if (
            sameMonthYear &&
            from.getFullYear() === todayYear &&
            fromMonth === todayMonth &&
            dayCount >= 16 &&
            dayCount <= 31
        ) {
            return 'Este mês';
        }

        // No mês passado: intervalo contido num único mês que é o anterior ao atual (priorizar antes de "Últimos N meses")
        const isLastMonth =
            sameMonthYear &&
            ((fromMonth === todayMonth - 1 && from.getFullYear() === todayYear) ||
                (todayMonth === 0 &&
                    fromMonth === 11 &&
                    from.getFullYear() === todayYear - 1));
        if (isLastMonth) {
            return 'No mês passado';
        }

        if (toStr === todayOnly && daysFromToday === -6) {
            return 'Na semana passada';
        }
        if (fromStr === todayOnly && daysToToday === 6) {
            return 'Na semana que vem';
        }

        const monthsDiff = differenceInMonths(to, from);
        if (monthsDiff >= 0 && monthsDiff <= 1) {
            if (
                from.getFullYear() === todayYear - 1 &&
                to.getFullYear() === todayYear - 1 &&
                fromMonth === todayMonth &&
                toMonth === todayMonth
            ) {
                return 'No mês passado';
            }
            if (
                from.getFullYear() === todayYear + 1 &&
                to.getFullYear() === todayYear + 1 &&
                fromMonth === todayMonth &&
                toMonth === todayMonth
            ) {
                return 'No próximo mês';
            }
            if (
                from.getFullYear() === todayYear &&
                to.getFullYear() === todayYear &&
                fromMonth === todayMonth - 1 &&
                toMonth === todayMonth - 1
            ) {
                return 'No mês passado';
            }
            if (
                from.getFullYear() === todayYear &&
                to.getFullYear() === todayYear &&
                fromMonth === todayMonth + 1 &&
                toMonth === todayMonth + 1
            ) {
                return 'No próximo mês';
            }
        }

        if (daysFromToday <= 0 && daysToToday <= 0 && monthsDiff >= 1) {
            return `Últimos ${monthsDiff + 1} meses`;
        }
        if (daysFromToday >= 0 && daysToToday >= 0 && monthsDiff >= 1) {
            if (monthsDiff >= 5) {
                return 'Próximos 6 meses';
            }
            return `Próximos ${monthsDiff + 1} meses`;
        }

        return `${format(from, 'dd/MM/yyyy', { locale: ptBR })} – ${format(to, 'dd/MM/yyyy', { locale: ptBR })}`;
    }

    return `${format(from, 'dd/MM/yyyy', { locale: ptBR })} – ${format(to, 'dd/MM/yyyy', { locale: ptBR })}`;
}

function startOfDayISO(date: Date): string {
    const d = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        0,
        0,
        0,
        0,
    );
    return d.toISOString();
}

function endOfDayISO(date: Date): string {
    const d = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        23,
        59,
        59,
        999,
    );
    return d.toISOString();
}

function getDateRange(
    period: PeriodOption,
    customStart: string,
    customEnd: string,
): { dateFrom: string; dateTo: string } {
    const today = new Date();
    switch (period) {
        case 'today':
            return {
                dateFrom: startOfDayISO(today),
                dateTo: endOfDayISO(today),
            };
        case '7days': {
            const from = new Date(today);
            from.setDate(from.getDate() - 7);
            return {
                dateFrom: startOfDayISO(from),
                dateTo: endOfDayISO(today),
            };
        }
        case '15days': {
            const from = new Date(today);
            from.setDate(from.getDate() - 15);
            return {
                dateFrom: startOfDayISO(from),
                dateTo: endOfDayISO(today),
            };
        }
        case 'custom':
            if (customStart && customEnd) {
                // Usar meio-dia local (YYYY-MM-DD + T12:00:00) para que o dia do calendário
                // seja sempre o correto: slice(0,10) e parseDate ficam certos; evita
                // endOfDayISO gerar ISO no dia seguinte em UTC (ex.: 21 → 22T02:59:59Z).
                return {
                    dateFrom: customStart + 'T12:00:00',
                    dateTo: customEnd + 'T12:00:00',
                };
            }
            return {
                dateFrom: startOfDayISO(today),
                dateTo: endOfDayISO(today),
            };
        default:
            return {
                dateFrom: startOfDayISO(today),
                dateTo: endOfDayISO(today),
            };
    }
}

export interface DashboardPeriodContextValue {
    period: PeriodOption;
    setPeriod: (p: PeriodOption) => void;
    customStart: string;
    customEnd: string;
    setCustomStart: (s: string) => void;
    setCustomEnd: (s: string) => void;
    isCustomOpen: boolean;
    setIsCustomOpen: (open: boolean) => void;
    dateFrom: string;
    dateTo: string;
    /** Rótulo para exibição: "Hoje, terça-feira, 06 de agosto", "Na semana passada", etc. */
    periodDisplayLabel: string;
}

const DashboardPeriodContext =
    createContext<DashboardPeriodContextValue | undefined>(undefined);

export function DashboardPeriodProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [period, setPeriod] = useState<PeriodOption>('today');
    const [customStart, setCustomStart] = useState<string>('');
    const [customEnd, setCustomEnd] = useState<string>('');
    const [isCustomOpen, setIsCustomOpen] = useState(false);

    const range = useMemo(
        () => getDateRange(period, customStart, customEnd),
        [period, customStart, customEnd],
    );

    const periodDisplayLabel = useMemo(
        () => getPeriodDisplayLabel(period, range.dateFrom, range.dateTo),
        [period, range.dateFrom, range.dateTo],
    );

    const value: DashboardPeriodContextValue = useMemo(
        () => ({
            period,
            setPeriod,
            customStart,
            customEnd,
            setCustomStart,
            setCustomEnd,
            isCustomOpen,
            setIsCustomOpen,
            dateFrom: range.dateFrom,
            dateTo: range.dateTo,
            periodDisplayLabel,
        }),
        [
            period,
            customStart,
            customEnd,
            isCustomOpen,
            range.dateFrom,
            range.dateTo,
            periodDisplayLabel,
        ],
    );

    return (
        <DashboardPeriodContext.Provider value={value}>
            {children}
        </DashboardPeriodContext.Provider>
    );
}

export function useDashboardPeriod(): DashboardPeriodContextValue {
    const ctx = useContext(DashboardPeriodContext);
    if (ctx === undefined) {
        throw new Error(
            'useDashboardPeriod must be used within DashboardPeriodProvider',
        );
    }
    return ctx;
}
