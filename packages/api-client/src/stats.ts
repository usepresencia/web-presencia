import { apiClient } from './client';
import type { DashboardStatsDTO } from '@eiaction/types';

export const statsApi = {
    async getStats(): Promise<DashboardStatsDTO> {
        return apiClient.get<DashboardStatsDTO>('/dashboard/stats');
    },
};
