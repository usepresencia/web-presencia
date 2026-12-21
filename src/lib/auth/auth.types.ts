// src/lib/auth/auth.types.ts

export type MembershipRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL' | 'CLIENT' | 'SUPPORT';
export type PlatformRole = 'INTERNAL_ADMIN' | 'INTERNAL_SUPPORT' | 'INTERNAL_BILLING' | 'COPYWRITE';
/** Mirrors the PlanCode enum in api-agendaflow's Prisma schema. */
export type PlanCode = 'essential' | 'pro' | 'studio' | 'ouvidoria' | 'kontal' | 'enterprise';

export interface ApiSessionSuccess {
    user: {
        id: string;
        firebaseUid: string;
        email: string | null;
        name: string | null;
        avatarUrl: string | null;
        isFounder: boolean;
        isPlatformUser?: boolean;
        platformRole?: PlatformRole | null;
        hasKontalAccess?: boolean;
    };
    tenants: Array<{
        tenantId: string;
        tenantName: string;
        tenantSlug: string | null;
        role: MembershipRole;
        isActive: boolean;
        joinedAt: string | null;
        plan: PlanCode | null;
    }>;
    isFirstLogin: boolean;
}

export type ApiSessionResponse = { status: 'not_activated' } | ApiSessionSuccess;

/** POST /auth/claim/redeem — session bootstrap plus the exchanged Firebase tokens. */
export type ApiClaimRedeemResponse = ApiSessionSuccess & {
    auth: { idToken: string; refreshToken: string };
};

export interface User {
    id: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    isPlatformUser?: boolean;
    platformRole?: PlatformRole | null;
    /** Tem acesso a alguma empresa do Kontal (vem da api-presencia). */
    hasKontalAccess?: boolean;
}

export interface Tenant {
    id: string;
    tenantId: string;
    tenantName: string;
    tenantSlug?: string;
    role: MembershipRole;
    isActive: boolean;
    joinedAt?: string;
    plan: PlanCode | null;
}

/** Client-facing session data — no token. */
export interface SessionInfo {
    user: User;
    tenants: Tenant[];
    currentTenantId: string;
    isFirstLogin: boolean;
}

/** Server-side session — includes token from httpOnly cookie. Never sent to client. */
export interface Session extends SessionInfo {
    token: string;
}

export interface LoginCredentials {
    emailOrUsername: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    sessionInfo?: SessionInfo;
    error?: string;
}

export interface AuthContextType {
    user: User | null;
    sessionInfo: SessionInfo | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    currentTenantId: string | null;
    isFirstLogin: boolean;
    login: (credentials: LoginCredentials) => Promise<AuthResponse>;
    logout: () => Promise<void>;
    selectTenant: (tenantId: string) => Promise<void>;
    setupPassword: (password: string) => Promise<void>;
}
