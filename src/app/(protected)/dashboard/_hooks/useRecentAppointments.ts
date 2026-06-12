'use client';

import { getRecentAppointmentsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

export function useRecentAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'recent', limit],
        queryFn: () => getRecentAppointmentsAction(limit),
    });
}
