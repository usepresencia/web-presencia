/**
 * Utilitários compartilhados para autenticação: labels de roles e resolução de tenant.
 *
 * @module auth.utils
 * @author presencia.com.br
 */

import type { PlatformRole, SessionInfo, Tenant, User } from './auth.types';

/** Mapeamento de MembershipRole para rótulo em português. */
export const ROLE_LABELS: Record<string, string> = {
    ADMIN: 'Administrador',
    RECEPTION: 'Recepção',
    PROFESSIONAL: 'Profissional',
    CLIENT: 'Cliente',
    SUPPORT: 'Suporte',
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

export function getPlatformRole(user: User | null): PlatformRole | null {
    return user?.platformRole ?? null;
}

export function isInternalAdmin(user: User | null): boolean {
    return user?.platformRole === 'INTERNAL_ADMIN';
}

export function isInternalSupport(user: User | null): boolean {
    return user?.platformRole === 'INTERNAL_SUPPORT';
}

export function isInternalBilling(user: User | null): boolean {
    return user?.platformRole === 'INTERNAL_BILLING';
}

export function isInternalUser(user: User | null): boolean {
    const role = user?.platformRole;
    // platformRole is the authoritative source — set by the API for all platform users.
    // INTERNAL_BILLING is excluded: blocked at login, and not an operator of the app.
    if (role) return role === 'INTERNAL_ADMIN' || role === 'INTERNAL_SUPPORT';
    // Fallback for stale session cookies predating platformRole mapping.
    // BILLING users can't reach this point (blocked at login); worst case is a stale
    // BILLING cookie, which resolves on next login.
    return user?.isPlatformUser === true;
}

/** Indica se o usuário pode entrar no Kontal (INTERNAL_ADMIN ou INTERNAL_BILLING). */
export function canAccessKontal(user: User | null): boolean {
    return isInternalAdmin(user) || isInternalBilling(user);
}

/** Indica se o Kontal é o único ambiente do usuário (INTERNAL_BILLING). */
export function isKontalOnlyUser(user: User | null): boolean {
    return isInternalBilling(user);
}
