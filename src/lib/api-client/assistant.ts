/**
 * Cliente API para perfis do assistente de IA.
 *
 * @module assistant
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export interface AssistantProfileDTO {
    name: string;
    isActive?: boolean;
    tone: 'Elegant_Warmth' | 'Charismatic' | 'friendly' | 'warm' | 'professional' | 'direct';
    speakingStyle: string;
    toneAdjustmentsByIntent: Record<
        string,
        {
            styleModifier: string;
            temperature: number;
        }
    >;
    intentModes: Record<string, string>;
    salesStrategy: string;
    linguisticTraits: {
        openings: string[];
        fillers: string[];
        empathyMarkers: string[];
        clarificationTactics: string[];
    };
    avoid: string[];
    principles: string[];
    personaBackground: string;
}

export interface AssistantProfileListItem {
    id: string;
    name: string;
    isDefault: boolean;
}

export const assistantApi = {
    async getDefaultProfile(): Promise<AssistantProfileDTO> {
        return apiClient.get<AssistantProfileDTO>('/assistant/profile/default');
    },

    async updateDefaultProfile(
        profile: Partial<AssistantProfileDTO>,
    ): Promise<AssistantProfileDTO> {
        return apiClient.put<AssistantProfileDTO>('/assistant/profile/default', profile);
    },

    async getAllProfiles(): Promise<AssistantProfileListItem[]> {
        return apiClient.get<AssistantProfileListItem[]>('/assistant/profiles');
    },

    async getProfile(id: string): Promise<AssistantProfileDTO> {
        return apiClient.get<AssistantProfileDTO>(`/assistant/profile/${id}`);
    },

    async createProfile(id: string, profile: AssistantProfileDTO): Promise<AssistantProfileDTO> {
        return apiClient.post<AssistantProfileDTO>('/assistant/profile', { id, profile });
    },

    async updateProfile(
        id: string,
        profile: Partial<AssistantProfileDTO>,
    ): Promise<AssistantProfileDTO> {
        return apiClient.put<AssistantProfileDTO>(`/assistant/profile/${id}`, profile);
    },

    async deleteProfile(id: string): Promise<void> {
        return apiClient.delete<void>(`/assistant/profile/${id}`);
    },

    async setDefaultProfile(id: string): Promise<{ success: boolean }> {
        return apiClient.post<{ success: boolean }>(`/assistant/profile/${id}/set-default`, {});
    },
};
