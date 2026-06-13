/**
 * Utilitários compartilhados para autenticação: labels de roles e resolução de tenant.
 *
 * @module auth.utils
 * @author presencia.com.br
 */

import type { SessionInfo, Tenant } from './auth.types';

/** Mapeamento de MembershipRole para rótulo em português. */
export const ROLE_LABELS: Record<string, string> = {
    ADMIN: 'Administrador',
    RECEPTION: 'Recepção',
    PROFESSIONAL: 'Profissional',
    CLIENT: 'Cliente',
};

/**
 * Retorna o rótulo do role do tenant ativo na sessão.
 * @param session - Sessão atual do usuário.
 * @param currentTenantId - ID do tenant selecionado.
 * @returns Label do role em português, ou "Recepção" como fallback.
 */
export function getTenantRoleLabel(
    session: SessionInfo | null,
    currentTenantId: string | null,
): string {
    const tenant = session?.tenants?.find(
        t => t.tenantId === currentTenantId || t.id === currentTenantId,
    );
    return tenant ? (ROLE_LABELS[tenant.role] ?? tenant.role) : 'Recepção';
}

/**
 * Retorna o ID estável de um tenant (preferindo tenantId sobre id).
 * @param t - Objeto Tenant.
 * @returns ID do tenant.
 */
export function getTenantId(t: Tenant): string {
    return t.tenantId ?? t.id;
}

/**
 * Retorna o nome de exibição de um tenant.
 * @param t - Objeto Tenant.
 * @returns Nome legível do tenant.
 */
export function getTenantLabel(t: Tenant): string {
    return t.tenantName ?? t.tenantSlug ?? t.id;
}

export function isInternalUser(user: import('./auth.types').User | null): boolean {
    return user?.isPlatformUser === true;
}
