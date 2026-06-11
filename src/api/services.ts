// src/api/services.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export interface ProfessionalServiceDTO {
    id: string;
    tenantId: string;
    professionalProfileId: string;
    name: string;
    description: string | null;
    durationMinutes: number;
    price: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceBody {
    name: string;
    description?: string | null;
    durationMinutes: number;
    price: number;
    imageUrl?: string | null;
}

export interface UpdateServiceBody {
    name?: string;
    description?: string | null;
    durationMinutes?: number;
    price?: number;
    imageUrl?: string | null;
    isActive?: boolean;
}

export async function listServices(
    includeInactive: boolean,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO[]> {
    const query = includeInactive ? '?includeInactive=true' : '';
    return apiGet<ProfessionalServiceDTO[]>(`/professional/me/services${query}`, headers);
}

export async function createService(
    body: CreateServiceBody,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO> {
    return apiPost<ProfessionalServiceDTO>('/professional/me/services', body, headers);
}

export async function updateService(
    id: string,
    body: Partial<UpdateServiceBody>,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO> {
    return apiPatch<ProfessionalServiceDTO>(`/professional/me/services/${id}`, body, headers);
}

export async function deleteService(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/services/${id}`, headers);
}
