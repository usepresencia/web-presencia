/**
 * Painel direito do login que alterna entre formulário e seletor de tenant.
 *
 * @module LoginRightPanel
 * @author agendaflow.com.br
 */

'use client';

import { useAuth } from '@/lib/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoginForm } from './LoginForm';
import { TenantSelector } from './TenantSelector';

export function LoginRightPanel() {
    const { isAuthenticated, session, currentTenantId, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;
        if (isAuthenticated && currentTenantId) {
            router.replace('/dashboard');
        }
    }, [isAuthenticated, currentTenantId, isLoading, router]);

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

    if (isAuthenticated && currentTenantId) {
        return null;
    }

    return <TenantSelector />;
}
