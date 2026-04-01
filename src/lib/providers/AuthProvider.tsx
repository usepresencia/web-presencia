/**
 * Provedor de contexto de autenticação e sessão do usuário.
 *
 * @module AuthProvider
 * @author agendaflow.com.br
 */

'use client';

import { apiClient, authApi } from '@/lib/api-client';
import { mapApiSessionToSession } from '@/lib/auth/auth.mappers';
import { authService } from '@/lib/auth/auth.service';
import { authStorage } from '@/lib/auth/auth.storage';
import type {
    AuthContextType,
    AuthResponse,
    LoginCredentials,
    Session,
    User,
} from '@/lib/auth/auth.types';
import { getFirebaseAuth } from '@/lib/firebase/config';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        apiClient.setAuthTokenGetter(authService.getAuthToken);
        apiClient.setTenantIdGetter(() => authStorage.getSession()?.currentTenantId ?? null);
    }, []);

    useEffect(() => {
        const auth = getFirebaseAuth();
        const unsubscribe = onAuthStateChanged(auth, async firebaseUser => {
            if (firebaseUser) {
                let sessionData = authService.checkSession();
                if (!sessionData) {
                    try {
                        const token = await firebaseUser.getIdToken();
                        const apiResponse = await authApi.postSession(token);
                        const mapped = mapApiSessionToSession(apiResponse, token);
                        if (!mapped) {
                            // Conta não ativada — limpar estado
                            setUser(null);
                            setSession(null);
                            setIsLoading(false);
                            return;
                        }
                        const stored = authStorage.getSession();
                        sessionData = {
                            ...mapped,
                            currentTenantId: stored?.currentTenantId ?? mapped.currentTenantId,
                        };
                        authStorage.setSession(sessionData);
                    } catch {
                        setUser(null);
                        setSession(null);
                        setIsLoading(false);
                        return;
                    }
                }
                setUser(sessionData.user);
                setSession(sessionData);
            } else {
                setUser(null);
                setSession(null);
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
        setIsLoading(true);
        try {
            const response = await authService.login(credentials);
            if (response.success && response.session) {
                setUser(response.session.user);
                setSession(response.session);
                // No redirect: show tenant selector on the same page (right panel)
            }
            return response;
        } finally {
            setIsLoading(false);
        }
    };

    const selectTenant = (tenantId: string): void => {
        if (!session?.tenants?.some(t => t.id === tenantId || t.tenantId === tenantId)) {
            return;
        }
        const next: Session = { ...session, currentTenantId: tenantId };
        setSession(next);
        authStorage.setSession(next);
        router.push('/dashboard');
    };

    const logout = async () => {
        setIsLoading(true);
        await authService.logout();
        setUser(null);
        setSession(null);
        setIsLoading(false);
        router.push('/login');
    };

    const setupPassword = async (password: string): Promise<void> => {
        const newSession = await authService.setupPassword(password);
        setUser(newSession.user);
        setSession(newSession);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                isAuthenticated: !!user,
                isLoading,
                currentTenantId: session?.currentTenantId ?? null,
                isFirstLogin: session?.isFirstLogin ?? false,
                login,
                logout,
                selectTenant,
                setupPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
