'use client';

import { getUpcomingAppointmentsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

export function useUpcomingAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'upcoming', limit],
        queryFn: () => getUpcomingAppointmentsAction(limit),
    });
}
