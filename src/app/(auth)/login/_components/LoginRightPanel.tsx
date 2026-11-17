/**
 * Painel direito do login que orquestra os passos de autenticação.
 *
 * Fluxo de ativação: /auth/claim?token → (ClaimHandler) → LoginForm → SetupPasswordForm → TenantSelector → /dashboard
 * Após autenticar, next=kontal retorna por /api/kontal-redirect; demais acessos seguem para TenantSelector → /dashboard.
 *
 * @module LoginRightPanel
 * @author presencia.com.br
 */

'use client';

import {
    hasKontalPlan,
    hasOuvidoriaPlan,
    isInternalUser,
    isKontalOnlyUser,
} from '@/lib/auth/auth.utils';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { LoginForm } from './LoginForm';
import { SetupPasswordForm } from './SetupPasswordForm';
import { TenantSelector } from './TenantSelector';

export function LoginRightPanel() {
    const { isAuthenticated, currentTenantId, isLoading, isFirstLogin, user, sessionInfo } =
        useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnToKontal = searchParams.get('next') === 'kontal';
    const needsPasswordSetup = searchParams.get('setup') === '1';
    const isInternal = isInternalUser(user);
    const isKontalOnly = isKontalOnlyUser(user, sessionInfo?.tenants);
    const isCopywriter = user?.platformRole === 'COPYWRITE';
    const isOuvidoria = hasOuvidoriaPlan(user, sessionInfo?.tenants);
    const isKontalClient = hasKontalPlan(user, sessionInfo?.tenants);

    useEffect(() => {
        if (isLoading) return;
        // Copywriters nunca veem a UI do web-presencia, redireciona direto pro admin console.
        if (isAuthenticated && isCopywriter) {
            window.location.href = '/api/admin-redirect';
            return;
        }
        if (isAuthenticated && returnToKontal && !isFirstLogin) {
            window.location.href = '/api/kontal-redirect';
            return;
        }
        // Funcionários da ouvidoria nunca veem a UI do web-presencia, redireciona pro ouvidoria-municipal.
        if (isAuthenticated && isOuvidoria) {
            window.location.href = '/api/ouvidoria-redirect';
            return;
        }
        // Clientes do plano Kontal não têm ambiente no Presencia: vão direto ao Kontal (depois de
        // definir a senha, na primeira entrada).
        if (isAuthenticated && isKontalClient && !isFirstLogin) {
            window.location.href = '/api/kontal-redirect';
            return;
        }
        // Billing users have no Presencia environment: go straight to Kontal.
        if (isAuthenticated && isKontalOnly && !isFirstLogin) {
            window.location.href = '/api/kontal-redirect';
            return;
        }
        // Internal users always land on TenantSelector to choose tenant or admin panel.
        if (!isInternal && isAuthenticated && currentTenantId && !isFirstLogin) {
            router.replace('/dashboard');
            return;
        }
        if (isAuthenticated && isFirstLogin && !needsPasswordSetup) {
            router.replace(returnToKontal ? '/login?setup=1&next=kontal' : '/login?setup=1');
        }
    }, [
        isAuthenticated,
        currentTenantId,
        isLoading,
        isFirstLogin,
        needsPasswordSetup,
        returnToKontal,
        router,
        isInternal,
        isKontalOnly,
        isCopywriter,
        isOuvidoria,
        isKontalClient,
    ]);

    if (
        isLoading ||
        (isAuthenticated && (isCopywriter || isOuvidoria || (isKontalClient && !isFirstLogin)))
    ) {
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

    if (isKontalOnly) {
        return (
            <div className="flex w-full max-w-md items-center justify-center py-12">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    if (isInternal) {
        return <TenantSelector />;
    }

    if (currentTenantId || (isFirstLogin && !needsPasswordSetup)) {
        return (
            <div className="flex w-full max-w-md items-center justify-center py-12">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    return <TenantSelector />;
}
