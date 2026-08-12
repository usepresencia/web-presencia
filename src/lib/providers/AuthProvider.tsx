// src/lib/providers/AuthProvider.tsx
'use client';

import {
    getSessionInfoAction,
    loginAction,
    logoutAction,
    selectTenantAction,
    setupPasswordAction,
} from '@/actions/auth';
import type { AuthContextType, LoginCredentials, SessionInfo } from '@/lib/auth/auth.types';
import { useRouter } from 'next/navigation';
import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        getSessionInfoAction()
            .then(info => setSessionInfo(info))
            .finally(() => setIsLoading(false));
    }, []);

    const login = useCallback(async (credentials: LoginCredentials) => {
        setIsLoading(true);
        try {
            const result = await loginAction(credentials);
            if (result.success && result.sessionInfo) {
                setSessionInfo(result.sessionInfo);
            }
            return result;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        setIsLoading(true);
        try {
            await logoutAction();
        } finally {
            setSessionInfo(null);
            setIsLoading(false);
        }
    }, []);

    const selectTenant = useCallback(
        async (tenantId: string) => {
            const prev = sessionInfo;
            setSessionInfo(prev ? { ...prev, currentTenantId: tenantId } : null);
            try {
                await selectTenantAction(tenantId);
                router.push('/dashboard');
            } catch (err) {
                setSessionInfo(prev);
                throw err;
            }
        },
        [router, sessionInfo],
    );

    const setupPassword = useCallback(async (password: string) => {
        const updated = await setupPasswordAction(password);
        setSessionInfo(updated);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user: sessionInfo?.user ?? null,
                sessionInfo,
                isAuthenticated: !!sessionInfo?.user,
                isLoading,
                currentTenantId: sessionInfo?.currentTenantId ?? null,
                isFirstLogin: sessionInfo?.isFirstLogin ?? false,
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
