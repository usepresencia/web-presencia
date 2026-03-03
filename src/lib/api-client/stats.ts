/**
 * Cliente API para estatísticas do dashboard.
 *
 * @module stats
 * @author agendaflow.com.br
 */
import { apiClient } from './client';
import { professionalApi } from './professional';

export interface DashboardStatsDTO {
    confirmed: number;
    scheduled: number;
    cancelled: number;
    activeContacts: number;
}

export interface AutomationActivityEventDTO {
    id?: string;
    occurredAt: string;
    description: string;
}

export interface StatsWithAutomationActivityDTO extends DashboardStatsDTO {
    automationActivity: AutomationActivityEventDTO[];
}

export const statsApi = {
    async getStats(): Promise<DashboardStatsDTO> {
        const stats = await professionalApi.getMyAppointmentStats();
        return {
            confirmed: stats.confirmed,
            scheduled: stats.pending,
            cancelled: stats.cancelled,
            activeContacts: 0,
        };
    },

    async getStatsWithAutomationActivity(): Promise<StatsWithAutomationActivityDTO> {
        const url = '/professional/me/stats?includeAutomationActivity=true';
        return apiClient.get<StatsWithAutomationActivityDTO>(url);
    },
};
