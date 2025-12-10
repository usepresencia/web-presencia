import type { DashboardStatsDTO } from '@eiaction/types';
import { apiClient } from './client';

export const statsApi = {
    async getStats(): Promise<DashboardStatsDTO> {
        return apiClient.get<DashboardStatsDTO>('/dashboard/stats');
    },
};
