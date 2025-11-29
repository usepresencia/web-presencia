import adminData from '@/data/admin.users.json';
import { Session, User } from '@eiaction/types';
import { authStorage } from './auth.storage';
import { AdminUserData, AuthResponse, LoginCredentials } from './auth.types';

export const authService = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const user = (adminData as AdminUserData[]).find(
            u =>
                (u.email === credentials.emailOrUsername ||
                    u.username === credentials.emailOrUsername) &&
                u.password === credentials.password,
        );

        if (!user) {
            return {
                success: false,
                error: 'Credenciais inválidas. Verifique seu usuário/email e senha.',
            };
        }

        const sessionUser: User = {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role === 'admin' ? 'admin' : 'user',
            name: user.name,
        };

        const session: Session = {
            user: sessionUser,
            token: 'mock-jwt-token-' + Date.now(),
            expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        };

        authStorage.setSession(session);

        return {
            success: true,
            session,
        };
    },

    logout: async (): Promise<void> => {
        authStorage.clearSession();
    },

    checkSession: (): Session | null => {
        const session = authStorage.getSession();
        if (!session) return null;

        if (Date.now() > session.expiresAt) {
            authStorage.clearSession();
            return null;
        }

        return session;
    },
};
