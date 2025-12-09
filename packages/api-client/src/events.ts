import { apiClient } from './client';
import type { EventDTO, EventsChartDataDTO } from '@eiaction/types';

export const eventsApi = {
    async list(): Promise<EventDTO[]> {
        return apiClient.get<EventDTO[]>('/events');
    },

    async get(id: string): Promise<EventDTO> {
        return apiClient.get<EventDTO>(`/events/${id}`);
    },

    async getRecent(limit: number = 5): Promise<EventDTO[]> {
        return apiClient.get<EventDTO[]>(`/events/recent?limit=${limit}`);
    },

    async getChartData(days: number = 7): Promise<EventsChartDataDTO[]> {
        return apiClient.get<EventsChartDataDTO[]>(`/events/chart?days=${days}`);
    },

    async create(data: Omit<EventDTO, 'id' | 'createdAt'>): Promise<EventDTO> {
        return apiClient.post<EventDTO>('/events', data);
    },

    async update(id: string, data: Partial<EventDTO>): Promise<EventDTO> {
        return apiClient.put<EventDTO>(`/events/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        return apiClient.delete<void>(`/events/${id}`);
    },
};
