/**
 * Tipos e interfaces para autenticação (User, Tenant, Session, credenciais, contexto).
 *
 * @module auth.types
 * @author agendaflow.com.br
 */

export interface User {
    id: string;
    email: string;
    username: string;
    role: 'admin' | 'user';
    name?: string;
    avatar?: string;
    avatarUrl?: string;
}

export interface Tenant {
    /** Stable id for x-tenant-id; API may return tenantId */
    id: string;
    type?: 'Professional' | 'Client';
    name?: string;
    tenantId?: string;
    tenantName?: string;
    tenantSlug?: string;
    role?: string;
    isActive?: boolean;
    joinedAt?: string;
}

export interface Session {
    user: User;
    token: string;
    expiresAt: number;
    tenants?: Tenant[];
    currentTenantId?: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface LoginCredentials {
    emailOrUsername: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    session?: Session;
    error?: string;
}

export interface AuthContextType {
    user: User | null;
    session: Session | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    currentTenantId: string | null;
    login: (credentials: LoginCredentials) => Promise<AuthResponse>;
    logout: () => void;
    selectTenant: (tenantId: string) => void;
}

export interface AdminUserData {
    id: string;
    email: string;
    username: string;
    password: string;
    role: 'admin' | 'user' | 'common';
    name?: string;
}
