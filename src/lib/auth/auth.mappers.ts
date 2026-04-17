/**
 * Funções de mapeamento entre respostas da API e tipos internos de autenticação.
 *
 * @module auth.mappers
 * @author agendaflow.com.br
 */

import type { ApiSessionResponse, Session, Tenant } from './auth.types';

/**
 * Converte a resposta bruta do backend (POST /auth/session) para o tipo Session
 * usado internamente pelo frontend.
 *
 * @param api - Resposta de POST /auth/session.
 * @param idToken - Firebase ID token usado na requisição; armazenado na sessão para reuso.
 * @returns Session mapeada, ou null se a conta não estiver ativada ({ status: 'not_activated' }).
 */
export function mapApiSessionToSession(api: ApiSessionResponse, idToken: string): Session | null {
    if ('status' in api) {
        // Conta não ativada — não gerar sessão
        return null;
    }

    const tenants: Tenant[] = api.tenants.map(t => ({
        id: t.tenantId,
        tenantId: t.tenantId,
        tenantName: t.tenantName,
        tenantSlug: t.tenantSlug ?? undefined,
        role: t.role,
        isActive: t.isActive,
        joinedAt: t.joinedAt ?? undefined,
    }));

    return {
        user: {
            id: api.user.id,
            email: api.user.email ?? '',
            name: api.user.name ?? undefined,
            avatarUrl: api.user.avatarUrl ?? undefined,
            isFounder: api.user.isFounder,
            isPlatformUser: api.user.isPlatformUser,
            platformRole: api.user.platformRole,
        },
        token: idToken,
        expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 dias
        tenants,
        isFirstLogin: api.isFirstLogin,
    };
}
