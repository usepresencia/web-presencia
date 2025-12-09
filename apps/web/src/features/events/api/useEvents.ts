'use client';

import { eventsApi } from '@eiaction/api-client';
import { useQuery } from '@tanstack/react-query';

export function useEvents() {
    return useQuery({
        queryKey: ['events'],
        queryFn: () => eventsApi.list(),
    });
}

export function useRecentEvents(limit: number = 5) {
    return useQuery({
        queryKey: ['events', 'recent', limit],
        queryFn: () => eventsApi.getRecent(limit),
    });
}

export function useEventsChart(days: number = 7) {
    return useQuery({
        queryKey: ['events', 'chart', days],
        queryFn: () => eventsApi.getChartData(days),
    });
}
