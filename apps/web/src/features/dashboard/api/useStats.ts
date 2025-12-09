'use client';

import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@eiaction/api-client';

export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: () => statsApi.getStats(),
    });
}
