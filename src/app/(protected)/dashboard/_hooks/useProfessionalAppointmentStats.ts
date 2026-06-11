'use client';

import { getAppointmentStatsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';
import { useDashboardPeriod } from '../_context/DashboardPeriodContext';

export function useProfessionalAppointmentStats() {
    const { dateFrom, dateTo } = useDashboardPeriod();

    return useQuery({
        queryKey: ['professional', 'appointments', 'stats', dateFrom, dateTo],
        queryFn: () => getAppointmentStatsAction({ dateFrom, dateTo }),
    });
}
