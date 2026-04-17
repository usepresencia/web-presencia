/**
 * Utilitários compartilhados para autenticação: labels de roles e resolução de tenant.
 *
 * @module auth.utils
 * @author agendaflow.com.br
 */

import type { Session, Tenant, User } from './auth.types';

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
    session: Session | null,
    currentTenantId: string | null,
): string {
    const tenant = session?.tenants?.find(
        t => t.tenantId === currentTenantId || t.id === currentTenantId,
    );
    return tenant ? (ROLE_LABELS[tenant.role] ?? tenant.role) : 'Recepção';
}

/**
 * Verifica se o usuário é um funcionário interno da plataforma (isPlatformUser).
 * Não confundir com isFounder, que é uma flag independente do tipo de acesso.
 * @param user - Usuário da sessão.
 * @returns true se o usuário tem acesso de staff interno.
 */
export function isInternalUser(user: User | null): boolean {
    return user?.isPlatformUser === true;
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
    return t.tenantName ?? t.name ?? t.tenantSlug ?? t.id;
}
