import { apiGet } from './_client';

export interface PresenciaMetricsDTO {
    bookingCompletionRate: number;
    noShowRate: number;
    avgTimeToBookMinutes: number | null;
    activeConfirmationSuccessRate: number;
    triggerConversionRate: number;
    avgUnknownStreak: number;
    totalConversations: number;
    totalAppointments: number;
    totalTriggersFired: number;
    totalTriggersCompleted: number;
}

export interface PresenciaMetricsParams {
    dateFrom?: string;
    dateTo?: string;
}

export async function getPresenciaMetrics(
    params: PresenciaMetricsParams = {},
    headers: Record<string, string>,
): Promise<PresenciaMetricsDTO> {
    const searchParams = new URLSearchParams();
    if (params.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) searchParams.set('dateTo', params.dateTo);
    const query = searchParams.toString();
    const path = query ? `/presencia/metrics?${query}` : '/presencia/metrics';
    return apiGet<PresenciaMetricsDTO>(path, headers);
}
