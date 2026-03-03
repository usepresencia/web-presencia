/**
 * Hook que busca a atividade de automação recente para exibição na recepção.
 *
 * @module useAutomationActivity
 * @author agendaflow.com.br
 */
'use client';

import { statsApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export function useAutomationActivity() {
    const query = useQuery({
        queryKey: ['stats', 'automationActivity'],
        queryFn: () => statsApi.getStatsWithAutomationActivity(),
    });
    const automationActivity = query.data?.automationActivity ?? [];
    return {
        ...query,
        automationActivity,
    };
}
