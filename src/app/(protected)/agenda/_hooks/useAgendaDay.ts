/**
 * Hook para gerenciar o estado da agenda do dia: data selecionada, filtros e lista de agendamentos.
 *
 * @module useAgendaDay
 * @author agendaflow.com.br
 */
'use client';

import { professionalApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { getDayRange, getWeekDaysAround } from '../_utils/agenda';

export type AgendaFilter = 'all' | 'confirmed' | 'pending' | 'cancelled' | 'finalized';

function getInitialDate(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
}

export function useAgendaDay() {
    const [selectedDate, setSelectedDateState] = useState<Date>(getInitialDate);
    const [filter, setFilter] = useState<AgendaFilter>('all');

    const { dateFrom, dateTo } = useMemo(
        () => getDayRange(selectedDate),
        [selectedDate],
    );

    const { data: appointments = [], isLoading } = useQuery({
        queryKey: [
            'professional',
            'appointments',
            'agenda-day',
            dateFrom,
            dateTo,
            filter,
        ],
        queryFn: async () => {
            const params = {
                dateFrom,
                dateTo,
                status: filter === 'all' ? undefined : filter,
            };
            return professionalApi.getMyAppointments(params);
        },
    });

    const weekDays = useMemo(
        () => getWeekDaysAround(selectedDate),
        [selectedDate],
    );

    const setSelectedDate = useCallback((date: Date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        setSelectedDateState(d);
    }, []);

    const goPrevWeek = useCallback(() => {
        setSelectedDateState(prev => {
            const next = new Date(prev);
            next.setDate(next.getDate() - 7);
            return next;
        });
    }, []);

    const goNextWeek = useCallback(() => {
        setSelectedDateState(prev => {
            const next = new Date(prev);
            next.setDate(next.getDate() + 7);
            return next;
        });
    }, []);

    return {
        selectedDate,
        setSelectedDate,
        weekDays,
        appointments,
        loading: isLoading,
        filter,
        setFilter,
        goPrevWeek,
        goNextWeek,
    };
}
