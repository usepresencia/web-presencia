'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export function useDashboardStream() {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (typeof EventSource === 'undefined') return;

        const source = new EventSource('/api/dashboard-stream');

        source.addEventListener('refresh:stats', () => {
            queryClient.invalidateQueries({
                queryKey: ['professional', 'appointments', 'stats'],
            });
        });

        source.addEventListener('refresh:activity', () => {
            queryClient.invalidateQueries({
                queryKey: ['stats', 'automationActivity'],
            });
        });

        source.onerror = () => {
            // EventSource reconecta automaticamente após erro
        };

        return () => {
            source.close();
        };
    }, [queryClient]);
}
