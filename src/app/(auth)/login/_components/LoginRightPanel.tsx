/**
 * Painel direito do login que orquestra os passos de autenticação.
 *
 * Fluxo de ativação: /auth/claim?token → (ClaimHandler) → LoginForm → SetupPasswordForm → TenantSelector → /dashboard
 * Fluxo de login normal: LoginForm → TenantSelector → /dashboard
 *
 * @module LoginRightPanel
 * @author presencia.com.br
 */

'use client';

import { useAuth } from '@/lib/providers/AuthProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { LoginForm } from './LoginForm';
import { SetupPasswordForm } from './SetupPasswordForm';
import { TenantSelector } from './TenantSelector';

export function LoginRightPanel() {
    const { isAuthenticated, currentTenantId, isLoading, isFirstLogin } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const needsPasswordSetup = searchParams.get('setup') === '1';

    useEffect(() => {
        if (isLoading) return;
        if (isAuthenticated && currentTenantId && !isFirstLogin) {
            router.replace('/dashboard');
            return;
        }
        if (isAuthenticated && isFirstLogin && !needsPasswordSetup) {
            router.replace('/login?setup=1');
        }
    }, [isAuthenticated, currentTenantId, isLoading, isFirstLogin, needsPasswordSetup, router]);

    if (isLoading) {
        return (
            <div className="flex w-full max-w-md items-center justify-center py-12">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <LoginForm />;
    }

    if (isFirstLogin && needsPasswordSetup) {
        return <SetupPasswordForm />;
    }

    if (
        (isAuthenticated && currentTenantId) ||
        (isAuthenticated && isFirstLogin && !needsPasswordSetup)
    ) {
        return (
            <div className="flex w-full max-w-md items-center justify-center py-12">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    return <TenantSelector />;
}
