import { apiDelete, apiGet, apiPost, apiPut } from './_client';

export interface AssistantProfileDTO {
    name: string;
    isActive?: boolean;
    tone: 'Elegant_Warmth' | 'Charismatic' | 'friendly' | 'warm' | 'professional' | 'direct';
    speakingStyle: string;
    toneAdjustmentsByIntent: Record<string, { styleModifier: string; temperature: number }>;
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

export async function getDefaultProfile(
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiGet<AssistantProfileDTO>('/assistant/profile/default', headers);
}

export async function updateDefaultProfile(
    profile: Partial<AssistantProfileDTO>,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPut<AssistantProfileDTO>('/assistant/profile/default', profile, headers);
}

export async function getAllProfiles(
    headers: Record<string, string>,
): Promise<AssistantProfileListItem[]> {
    return apiGet<AssistantProfileListItem[]>('/assistant/profiles', headers);
}

export async function getProfile(
    id: string,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiGet<AssistantProfileDTO>(`/assistant/profile/${id}`, headers);
}

export async function createProfile(
    id: string,
    profile: AssistantProfileDTO,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPost<AssistantProfileDTO>('/assistant/profile', { id, profile }, headers);
}

export async function updateProfile(
    id: string,
    profile: Partial<AssistantProfileDTO>,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPut<AssistantProfileDTO>(`/assistant/profile/${id}`, profile, headers);
}

export async function deleteProfile(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/assistant/profile/${id}`, headers);
}

export async function setDefaultProfile(
    id: string,
    headers: Record<string, string>,
): Promise<{ success: boolean }> {
    return apiPost<{ success: boolean }>(`/assistant/profile/${id}/set-default`, {}, headers);
}
