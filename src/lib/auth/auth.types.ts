/**
 * Tipos e interfaces para autenticação (User, Tenant, Session, credenciais, contexto).
 *
 * @module auth.types
 * @author agendaflow.com.br
 */

export type MembershipRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL' | 'CLIENT';

export type PlatformRole = 'SUPPORT' | 'INTERNAL_ADMIN';

export type ApiSessionResponse =
    | { status: 'not_activated' }
    | {
          user: {
              id: string;
              firebaseUid: string;
              email: string | null;
              name: string | null;
              avatarUrl: string | null;
              isFounder: boolean;
              isPlatformUser: boolean;
              platformRole: PlatformRole | null;
          };
          tenants: Array<{
              tenantId: string;
              tenantName: string;
              tenantSlug: string | null;
              role: MembershipRole;
              isActive: boolean;
              joinedAt: string | null;
          }>;
          isFirstLogin: boolean;
      };

export interface User {
    id: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    isFounder?: boolean;
    isPlatformUser?: boolean;
    platformRole?: PlatformRole | null;
}

export interface Tenant {
    /** Stable id for x-tenant-id; API may return tenantId */
    id: string;
    type?: 'Professional' | 'Client';
    name?: string;
    tenantId: string;
    tenantName: string;
    tenantSlug?: string;
    role: MembershipRole;
    isActive: boolean;
    joinedAt?: string;
}

export interface Session {
    user: User;
    token: string;
    expiresAt: number;
    tenants?: Tenant[];
    currentTenantId?: string;
    isFirstLogin?: boolean;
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
    isFirstLogin: boolean;
    login: (credentials: LoginCredentials) => Promise<AuthResponse>;
    logout: () => void;
    selectTenant: (tenantId: string) => void;
    setupPassword: (password: string) => Promise<void>;
}
