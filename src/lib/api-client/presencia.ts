/**
 * Cliente API para métricas do Presencia (GET /presencia/metrics).
 *
 * @module presencia
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

/** Resposta de GET /presencia/metrics. */
export interface PresenciaMetricsDTO {
    /** Taxa de agendamentos concluídos (0–1): completed / created no período. */
    bookingCompletionRate: number;
    /** Taxa de no-show (0–1): noShows / created no período. */
    noShowRate: number;
    /** Tempo médio até agendar (minutos). Hoje sempre null quando não implementado. */
    avgTimeToBookMinutes: number | null;
    /** Taxa de sucesso dos triggers de confirmação ativa (0–1). */
    activeConfirmationSuccessRate: number;
    /** Taxa de conversão dos triggers: concluídos / disparados (0–1). */
    triggerConversionRate: number;
    /** Média de "unknown streak" nas conversas do tenant. */
    avgUnknownStreak: number;
    /** Contagem de eventos MESSAGE_INBOUND no período (proxy de conversas). */
    totalConversations: number;
    /** Agendamentos criados no período (eventos APPOINTMENT_CREATED). */
    totalAppointments: number;
    /** Triggers disparados (DONE ou FAILED) no período. */
    totalTriggersFired: number;
    /** Triggers concluídos com sucesso (DONE) no período. */
    totalTriggersCompleted: number;
}

export interface PresenciaMetricsParams {
    dateFrom?: string;
    dateTo?: string;
}

export const presenciaApi = {
    /**
     * GET /presencia/metrics
     * Métricas do Presencia para o tenant. Query opcionais: dateFrom, dateTo (yyyy-MM-dd).
     */
    async getMetrics(
        params?: PresenciaMetricsParams,
    ): Promise<PresenciaMetricsDTO> {
        const searchParams = new URLSearchParams();
        if (params?.dateFrom) searchParams.set('dateFrom', params.dateFrom);
        if (params?.dateTo) searchParams.set('dateTo', params.dateTo);
        const query = searchParams.toString();
        const endpoint = query
            ? `/presencia/metrics?${query}`
            : '/presencia/metrics';
        return apiClient.get<PresenciaMetricsDTO>(endpoint);
    },
};
