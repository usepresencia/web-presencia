'use client';

import { followUpsApi } from '@eiaction/api-client';
import { useQuery } from '@tanstack/react-query';

export function useFollowUps() {
    return useQuery({
        queryKey: ['followups'],
        queryFn: () => followUpsApi.list(),
    });
}

export function useUpcomingFollowUps(limit: number = 5) {
    return useQuery({
        queryKey: ['followups', 'upcoming', limit],
        queryFn: () => followUpsApi.getUpcoming(limit),
    });
}
