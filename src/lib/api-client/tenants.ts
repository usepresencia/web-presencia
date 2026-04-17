/**
 * Cliente API para gerenciamento de tenants (plataforma).
 *
 * @module tenants
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export interface TenantDTO {
    id: string;
    name: string;
    slug?: string;
    isActive: boolean;
    isSandbox?: boolean;
    createdAt?: string;
}

export const tenantApi = {
    /**
     * Lista todos os tenants da plataforma.
     * Requer role INTERNAL_ADMIN ou INTERNAL_SUPPORT.
     */
    async getAllTenants(contextTenantId?: string): Promise<TenantDTO[]> {
        return apiClient.request<TenantDTO[]>('/tenants', {
            method: 'GET',
            headers: contextTenantId ? { 'x-tenant-id': contextTenantId } : undefined,
        });
    },

    /**
     * Retorna detalhes de um tenant específico.
     */
    async getTenantById(id: string): Promise<TenantDTO> {
        return apiClient.get<TenantDTO>(`/tenants/${id}`);
    },
};
