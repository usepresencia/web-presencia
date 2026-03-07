/**
 * Hook que retorna os próximos agendamentos do profissional a partir de hoje.
 *
 * @module useUpcomingAppointments
 * @author agendaflow.com.br
 */
'use client';

import { professionalApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

/**
 * Retorna os próximos agendamentos a partir de hoje (endpoint dedicado; não depende do período do dashboard).
 * @param limit - Número máximo de itens (default 5).
 */
export function useUpcomingAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'upcoming', limit],
        queryFn: () => professionalApi.getUpcoming(limit),
    });
}
