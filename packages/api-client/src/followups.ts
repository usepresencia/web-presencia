import type { FollowUpDTO } from '@eiaction/types';
import { apiClient } from './client';

export const followUpsApi = {
    async list(): Promise<FollowUpDTO[]> {
        return apiClient.get<FollowUpDTO[]>('/followups');
    },

    async get(id: string): Promise<FollowUpDTO> {
        return apiClient.get<FollowUpDTO>(`/followups/${id}`);
    },

    async getUpcoming(limit: number = 5): Promise<FollowUpDTO[]> {
        return apiClient.get<FollowUpDTO[]>(`/followups/upcoming?limit=${limit}`);
    },

    async create(data: Omit<FollowUpDTO, 'id' | 'createdAt'>): Promise<FollowUpDTO> {
        return apiClient.post<FollowUpDTO>('/followups', data);
    },

    async update(id: string, data: Partial<FollowUpDTO>): Promise<FollowUpDTO> {
        return apiClient.put<FollowUpDTO>(`/followups/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        return apiClient.delete<void>(`/followups/${id}`);
    },
};
