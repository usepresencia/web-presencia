/**
 * Constantes de React Query keys
 * Centraliza as chaves para evitar duplicação e inconsistência
 *
 * @module query-keys
 * @author agendaflow.com.br
 */

/**
 * Query keys para autenticação e tenants
 */
export const AUTH_QUERY_KEYS = {
    /**
     * Todos os tenants da plataforma (apenas para admins)
     * @param contextTenantId - ID do tenant para contexto (opcional)
     */
    platformTenants: (contextTenantId?: string | null) =>
        ['platform-tenants', contextTenantId ?? 'no-context'] as const,
} as const;
