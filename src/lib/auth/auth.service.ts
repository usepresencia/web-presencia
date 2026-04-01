/**
 * Serviço de autenticação (login, logout, verificação de sessão, setup de senha).
 *
 * @module auth.service
 * @author agendaflow.com.br
 */
import { authApi } from '@/lib/api-client';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { getFirebaseAuth } from '@/lib/firebase/config';
import {
    signInWithCustomToken,
    signInWithEmailAndPassword,
    signOut,
    updatePassword,
} from 'firebase/auth';
import { mapApiSessionToSession } from './auth.mappers';
import { authStorage } from './auth.storage';
import type { AuthResponse, LoginCredentials, Session } from './auth.types';

export const authService = {
    /**
     * Autentica com e-mail e senha via Firebase e cria a sessão no backend.
     * @param credentials - E-mail/usuário e senha.
     * @returns AuthResponse com sessão em caso de sucesso, ou mensagem de erro.
     */
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        try {
            const auth = getFirebaseAuth();
            const userCredential = await signInWithEmailAndPassword(
                auth,
                credentials.emailOrUsername,
                credentials.password,
            );
            const idToken = await userCredential.user.getIdToken();
            const apiResponse = await authApi.postSession(idToken);

            if ('status' in apiResponse && apiResponse.status === 'not_activated') {
                await signOut(auth);
                return { success: false, error: AuthMessages.notActivated };
            }

            const session = mapApiSessionToSession(apiResponse, idToken);
            if (!session) {
                await signOut(auth);
                return { success: false, error: AuthMessages.notActivated };
            }

            authStorage.setSession(session);
            return { success: true, session };
        } catch {
            return {
                success: false,
                error: AuthMessages.invalidCredentials,
            };
        }
    },

    /** Encerra a sessão Firebase e limpa o storage local. */
    logout: async (): Promise<void> => {
        const auth = getFirebaseAuth();
        await signOut(auth);
        authStorage.clearSession();
    },

    /**
     * Lê a sessão do storage e verifica se ainda é válida (não expirada).
     * @returns Sessão válida ou null se inexistente/expirada.
     */
    checkSession: (): Session | null => {
        const session = authStorage.getSession();
        if (!session) return null;
        if (Date.now() > session.expiresAt) {
            authStorage.clearSession();
            return null;
        }
        return session;
    },

    /**
     * Retorna o Firebase ID token do usuário autenticado, ou null se não houver sessão ativa.
     * @returns ID token ou null.
     */
    getAuthToken: async (): Promise<string | null> => {
        const auth = getFirebaseAuth();
        const user = auth.currentUser;
        if (!user) return null;
        return user.getIdToken();
    },

    /**
     * Autentica via Firebase Custom Token gerado pelo módulo de billing.
     * Usado no fluxo /auth/claim?token=... após ativação externa.
     *
     * Fluxo:
     *   1. Backend (via /api/v1/auth/claim): Firebase REST + verifyIdToken + sessão
     *   2. Autentica no Firebase client-side para manter o estado de auth (getIdToken, setupPassword…)
     *   3. Cria e armazena a sessão local
     *
     * Retorna a sessão criada (com isFirstLogin: true para novos usuários).
     */
    activateWithToken: async (customToken: string): Promise<Session> => {
        // 1. Backend (via /api/v1/auth/claim): Firebase REST + verifyIdToken + sessão
        const apiResponse = await authApi.claimSession(customToken);

        // Previne Race Condition com AuthProvider guardando sessão temporária
        // antes do Firebase emitir o evento onAuthStateChanged
        const tempSession = mapApiSessionToSession(apiResponse, customToken);
        if (!tempSession) {
            throw new Error(AuthMessages.notActivated);
        }
        authStorage.setSession(tempSession);

        // 2. Firebase client-side: mantém estado para getIdToken(), setupPassword()…
        const auth = getFirebaseAuth();
        const userCredential = await signInWithCustomToken(auth, customToken);
        const idToken = await userCredential.user.getIdToken();

        // Atualiza a sessão com o JWT real definitivo
        const session = { ...tempSession, token: idToken };
        authStorage.setSession(session);
        return session;
    },

    /**
     * Atualiza a senha do usuário Firebase autenticado (fluxo de primeiro login).
     * Após atualizar, força refresh do token e busca nova sessão do backend.
     * Retorna a sessão atualizada (sem isFirstLogin).
     */
    setupPassword: async (newPassword: string): Promise<Session> => {
        const auth = getFirebaseAuth();
        const firebaseUser = auth.currentUser;
        if (!firebaseUser) throw new Error('Usuário não autenticado.');

        await updatePassword(firebaseUser, newPassword);

        // Força refresh do token após troca de senha
        const freshToken = await firebaseUser.getIdToken(true);
        const apiResponse = await authApi.postSession(freshToken);

        const session = mapApiSessionToSession(apiResponse, freshToken);
        if (!session) throw new Error('Sessão inválida após setup de senha.');

        authStorage.setSession(session);
        return session;
    },
};
