/**
 * Serviço de autenticação (login, logout, verificação de sessão).
 *
 * @module auth.service
 * @author agendaflow.com.br
 */
import { authApi } from '@/lib/api-client';
import type { Session } from './auth.types';
import { authStorage } from './auth.storage';
import type { AuthResponse, LoginCredentials } from './auth.types';
import { getFirebaseAuth } from '@/lib/firebase/config';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { Auth as AuthMessages } from '@/lib/errors/messages';

export const authService = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        try {
            const auth = getFirebaseAuth();
            const userCredential = await signInWithEmailAndPassword(
                auth,
                credentials.emailOrUsername,
                credentials.password,
            );
            const idToken = await userCredential.user.getIdToken();
            const session = await authApi.postSession(idToken);
            authStorage.setSession(session);
            return { success: true, session };
        } catch (error) {
            return {
                success: false,
                error: AuthMessages.invalidCredentials,
            };
        }
    },

    logout: async (): Promise<void> => {
        const auth = getFirebaseAuth();
        await signOut(auth);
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

    getAuthToken: async (): Promise<string | null> => {
        const auth = getFirebaseAuth();
        const user = auth.currentUser;
        if (!user) return null;
        return user.getIdToken();
    },
};
