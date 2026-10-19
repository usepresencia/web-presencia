// src/lib/providers/AuthProvider.tsx
'use client';

import {
    getSessionInfoAction,
    loginAction,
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

    // Navegação de página cheia pro Route Handler, não uma Server Action:
    // logoutAction() mutava cookies e era chamada como um bare `await` num
    // client component, o que faz o Next.js revalidar a rota atual
    // automaticamente antes do redirect() surtir efeito. Páginas protegidas
    // usam requireSession() sem tratamento de erro (dezenas de actions em
    // src/actions/*), então essa revalidação quebrava com uma exceção não
    // tratada em vez de navegar, deixando o usuário preso numa tela de
    // "não autorizado" mesmo com os cookies já limpos no servidor.
    const logout = useCallback(async () => {
        window.location.href = '/api/logout';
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
