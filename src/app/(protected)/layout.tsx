/**
 * Layout compartilhado para rotas protegidas com autenticação e barra lateral.
 *
 * @module ProtectedLayout
 * @author agendaflow.com.br
 */
'use client';

import { useAuth } from '@/lib/providers/AuthProvider';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sidebar } from './_components/Sidebar';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading, currentTenantId } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated || !currentTenantId) {
            router.push('/login');
        }
    }, [isAuthenticated, currentTenantId, isLoading, router, pathname]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="border-primary h-12 w-12 animate-spin rounded-full border-4 border-t-transparent" />
            </div>
        );
    }

    if (!isAuthenticated || !currentTenantId) {
        return null;
    }

    return (
        <div className="bg-card flex h-screen flex-col overflow-hidden md:flex-row">
            <Sidebar
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                onMobileClose={() => setMobileOpen(false)}
            />

            <div className="bg-muted md:border-primary/5 flex min-w-0 flex-1 flex-col overflow-hidden md:relative md:z-10 md:rounded-l-[2rem] md:border-l md:shadow-xl">
                <main className="bg-muted flex-1 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}
