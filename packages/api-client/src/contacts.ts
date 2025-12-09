import type { ContactDTO } from '@eiaction/types';
import { apiClient } from './client';

export const contactsApi = {
    async list(): Promise<ContactDTO[]> {
        return apiClient.get<ContactDTO[]>('/contacts');
    },

    async get(id: string): Promise<ContactDTO> {
        return apiClient.get<ContactDTO>(`/contacts/${id}`);
    },

    async getRecent(limit: number = 5): Promise<ContactDTO[]> {
        return apiClient.get<ContactDTO[]>(`/contacts/recent?limit=${limit}`);
    },

    async create(data: Omit<ContactDTO, 'id' | 'createdAt'>): Promise<ContactDTO> {
        return apiClient.post<ContactDTO>('/contacts', data);
    },

    async update(id: string, data: Partial<ContactDTO>): Promise<ContactDTO> {
        return apiClient.put<ContactDTO>(`/contacts/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        return apiClient.delete<void>(`/contacts/${id}`);
    },
};
