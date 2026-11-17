// src/lib/auth/session.ts
import { cookies } from 'next/headers';
import type { Session, SessionInfo, Tenant, User } from './auth.types';

export const COOKIE_AUTH = 'presencia-auth';
export const COOKIE_REFRESH = 'presencia-refresh';
export const COOKIE_SESSION = 'presencia-session';
export const COOKIE_TENANT = 'presencia-tenant';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds
const isProduction = process.env.NODE_ENV === 'production';

/** Build Session from httpOnly cookies. Returns null if not authenticated. */
export async function getSession(): Promise<Session | null> {
    const store = await cookies();
    const token = store.get(COOKIE_AUTH)?.value;
    const sessionJson = store.get(COOKIE_SESSION)?.value;
    const tenantId = store.get(COOKIE_TENANT)?.value;

    if (!token || !sessionJson) return null;

    try {
        const sessionInfo = JSON.parse(sessionJson) as SessionInfo;
        const currentTenantId = tenantId ?? sessionInfo.currentTenantId;
        return { ...sessionInfo, token, currentTenantId };
    } catch {
        return null;
    }
}

/** Returns session without token — safe to pass to client. */
export async function getSessionInfo(): Promise<SessionInfo | null> {
    const store = await cookies();
    const sessionJson = store.get(COOKIE_SESSION)?.value;
    const tenantId = store.get(COOKIE_TENANT)?.value;

    if (!sessionJson) return null;

    try {
        const info = JSON.parse(sessionJson) as SessionInfo;
        return { ...info, currentTenantId: tenantId ?? info.currentTenantId };
    } catch {
        return null;
    }
}

/** Throws if not authenticated — use in Server Actions. */
export async function requireSession(): Promise<Session> {
    const session = await getSession();
    if (!session) throw new Error('Unauthorized');
    return session;
}

export interface SetSessionOptions {
    idToken: string;
    refreshToken: string;
    sessionInfo: SessionInfo;
}

/** Persists auth cookies after login. */
export async function setSessionCookies(opts: SetSessionOptions): Promise<void> {
    const store = await cookies();
    const base = {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict' as const,
        path: '/',
        maxAge: COOKIE_MAX_AGE,
    };

    store.set(COOKIE_AUTH, opts.idToken, base);
    store.set(COOKIE_REFRESH, opts.refreshToken, base);
    store.set(COOKIE_SESSION, JSON.stringify(opts.sessionInfo), base);
    if (opts.sessionInfo.currentTenantId) {
        store.set(COOKIE_TENANT, opts.sessionInfo.currentTenantId, base);
    } else {
        store.delete(COOKIE_TENANT);
    }
}

/** Clears all auth cookies on logout. */
export async function clearSessionCookies(): Promise<void> {
    const store = await cookies();
    store.delete(COOKIE_AUTH);
    store.delete(COOKIE_REFRESH);
    store.delete(COOKIE_SESSION);
    store.delete(COOKIE_TENANT);
}

/** Updates the active tenant cookie. */
export async function updateTenantCookie(tenantId: string): Promise<void> {
    const store = await cookies();
    store.set(COOKIE_TENANT, tenantId, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict',
        path: '/',
        maxAge: COOKIE_MAX_AGE,
    });
}

/** Maps ApiSessionResponse to SessionInfo. Returns null if account not activated. */
export function mapApiResponseToSessionInfo(
    api: import('./auth.types').ApiSessionResponse | import('./auth.types').ApiClaimRedeemResponse,
): SessionInfo | null {
    if ('status' in api) return null;

    const tenants: Tenant[] = api.tenants.map(t => ({
        id: t.tenantId,
        tenantId: t.tenantId,
        tenantName: t.tenantName,
        tenantSlug: t.tenantSlug ?? undefined,
        role: t.role,
        isActive: t.isActive,
        joinedAt: t.joinedAt ?? undefined,
        plan: t.plan ?? null,
    }));

    const user: User = {
        id: api.user.id,
        email: api.user.email ?? '',
        name: api.user.name ?? undefined,
        avatarUrl: api.user.avatarUrl ?? undefined,
        isPlatformUser: api.user.isPlatformUser ?? false,
        platformRole: api.user.platformRole ?? null,
        hasKontalAccess: api.user.hasKontalAccess === true,
    };

    const activeTenants = tenants.filter(t => t.isActive);

    return {
        user,
        tenants,
        currentTenantId: activeTenants.length === 1 ? (activeTenants[0]?.tenantId ?? '') : '',
        isFirstLogin: api.isFirstLogin,
    };
}
