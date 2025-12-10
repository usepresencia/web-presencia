'use client';

import { statsApi } from '@eiaction/api-client';
import { useQuery } from '@tanstack/react-query';

export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: () => statsApi.getStats(),
    });
}
