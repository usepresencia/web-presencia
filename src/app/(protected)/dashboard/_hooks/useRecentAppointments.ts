/**
 * Hook que retorna os atendimentos recentes do profissional (para trás a partir de hoje).
 *
 * @module useRecentAppointments
 * @author agendaflow.com.br
 */
'use client';

import { professionalApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

/**
 * Retorna os atendimentos recentes (para trás a partir de hoje; endpoint dedicado; não depende do período do dashboard).
 * @param limit - Número máximo de itens (default 5).
 */
export function useRecentAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'recent', limit],
        queryFn: () => professionalApi.getRecent(limit),
    });
}
