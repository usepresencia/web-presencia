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
    // INTERNAL_BILLING is excluded: it is not an operator of the app and goes straight to Kontal.
    if (role)
        return role === 'INTERNAL_ADMIN' || role === 'INTERNAL_SUPPORT' || role === 'COPYWRITE';
    // Fallback for stale session cookies predating platformRole mapping.
    // Worst case is a stale BILLING cookie, which resolves on next login.
    return user?.isPlatformUser === true;
}

/**
 * Indica se o Kontal é o único ambiente do usuário: a cobrança interna (INTERNAL_BILLING) ou
 * quem tem acesso ao Kontal e nenhum tenant no Presencia (ex.: convidado pelo próprio Kontal).
 */
export function isKontalOnlyUser(user: User | null, tenants: Tenant[] | undefined = []): boolean {
    if (isInternalBilling(user)) return true;
    return user?.hasKontalAccess === true && (tenants?.length ?? 0) === 0;
}

/**
 * Indica se a sessão pertence a um tenant com plano ouvidoria.
 *
 * Plataforma/internos são excluídos de propósito: o endpoint de bootstrap de sessão
 * retorna todos os tenants do banco para usuários internos (INTERNAL_ADMIN,
 * INTERNAL_SUPPORT, etc), não apenas os tenants dos quais o usuário é membro. Sem essa
 * checagem, a existência do tenant da Prefeitura (plan: 'ouvidoria') faria qualquer
 * usuário interno ser redirecionado para o app da ouvidoria a cada login.
 *
 * @param user - Usuário atual (client User ou server Session/SessionInfo user).
 * @param tenants - Lista de tenants da sessão.
 * @returns true se algum tenant tem plan === 'ouvidoria' e o usuário não é da plataforma.
 */
export function hasOuvidoriaPlan(
    user: User | null | undefined,
    tenants: Tenant[] | undefined,
): boolean {
    if (user?.isPlatformUser === true) return false;
    return tenants?.some(t => t.plan === 'ouvidoria') === true;
}

/**
 * Indica se o tenant ATIVO da sessão (currentTenantId) tem plano ouvidoria.
 *
 * Diferente de hasOuvidoriaPlan, aqui não há exclusão de usuário de plataforma: o
 * objetivo é bloquear o web-presencia pra qualquer um, inclusive internal admin, que
 * esteja de fato operando com um tenant ouvidoria selecionado — não olha a lista
 * inteira de tenants do usuário, só o que está ativo no momento.
 *
 * @param tenants - Lista de tenants da sessão.
 * @param tenantId - ID do tenant ativo (session.currentTenantId).
 * @returns true se o tenant ativo tem plan === 'ouvidoria'.
 */
export function isOuvidoriaTenant(
    tenants: Tenant[] | undefined,
    tenantId: string | null | undefined,
): boolean {
    if (!tenantId) return false;
    return tenants?.some(t => getTenantId(t) === tenantId && t.plan === 'ouvidoria') === true;
}

/**
 * Indica se a sessão pertence a um cliente com plano Kontal.
 *
 * Como em hasOuvidoriaPlan, a equipe da plataforma fica de fora: ela recebe todos os tenants do
 * banco e seria desviada para o Kontal a cada login só porque existe um cliente Kontal.
 *
 * @param user - Usuário atual.
 * @param tenants - Lista de tenants da sessão.
 * @returns true se algum tenant tem plan === 'kontal' e o usuário não é da plataforma.
 */
export function hasKontalPlan(
    user: User | null | undefined,
    tenants: Tenant[] | undefined,
): boolean {
    if (user?.isPlatformUser === true) return false;
    return tenants?.some(t => t.plan === 'kontal') === true;
}

/**
 * Indica se o tenant ATIVO da sessão tem plano Kontal. Vale também para a equipe da plataforma:
 * quem opera um tenant Kontal selecionado não deve cair no painel do Presencia.
 *
 * @param tenants - Lista de tenants da sessão.
 * @param tenantId - ID do tenant ativo (session.currentTenantId).
 * @returns true se o tenant ativo tem plan === 'kontal'.
 */
export function isKontalTenant(
    tenants: Tenant[] | undefined,
    tenantId: string | null | undefined,
): boolean {
    if (!tenantId) return false;
    return tenants?.some(t => getTenantId(t) === tenantId && t.plan === 'kontal') === true;
}

/**
 * Indica se a sessão pertence a um cliente com plano Enterprise, que só usa o admin de formulários.
 *
 * Como em hasOuvidoriaPlan e hasKontalPlan, a equipe da plataforma fica de fora: ela recebe todos
 * os tenants do banco e seria desviada para o admin a cada login só porque existe um cliente Enterprise.
 *
 * @param user - Usuário atual.
 * @param tenants - Lista de tenants da sessão.
 * @returns true se algum tenant tem plan === 'enterprise' e o usuário não é da plataforma.
 */
export function hasEnterprisePlan(
    user: User | null | undefined,
    tenants: Tenant[] | undefined,
): boolean {
    if (user?.isPlatformUser === true) return false;
    return tenants?.some(t => t.plan === 'enterprise') === true;
}
