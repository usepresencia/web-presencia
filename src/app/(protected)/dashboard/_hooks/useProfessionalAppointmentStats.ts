/**
 * Hook que retorna estatísticas de agendamentos do profissional para o período do dashboard.
 *
 * @module useProfessionalAppointmentStats
 * @author agendaflow.com.br
 */
'use client';

import { useDashboardPeriod } from '../_context/DashboardPeriodContext';
import { professionalApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

/**
 * Retorna stats de agendamentos (pending, confirmed, finalized, cancelled, remainingHours)
 * para o período atual do dashboard (dateFrom/dateTo do DashboardPeriodContext).
 */
export function useProfessionalAppointmentStats() {
    const { dateFrom, dateTo } = useDashboardPeriod();

    return useQuery({
        queryKey: ['professional', 'appointments', 'stats', dateFrom, dateTo],
        queryFn: () =>
            professionalApi.getMyAppointmentStats({ dateFrom, dateTo }),
    });
}
