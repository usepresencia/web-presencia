'use client';

import { getStatsWithAutomationActivityAction } from '@/actions/stats';
import { useQuery } from '@tanstack/react-query';

export function useAutomationActivity() {
    const query = useQuery({
        queryKey: ['stats', 'automationActivity'],
        queryFn: () => getStatsWithAutomationActivityAction(),
    });
    const automationActivity = query.data?.automationActivity ?? [];
    return {
        ...query,
        automationActivity,
    };
}
