// src/app/auth/claim/_components/ClaimHandler.tsx
'use client';

import { activateWithTokenAction } from '@/actions/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export function ClaimHandler() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setError('Token de ativação não encontrado. Verifique o link e tente novamente.');
            return;
        }

        const tenant = searchParams.get('tenant');

        activateWithTokenAction(token)
            .then(() => {
                const params = new URLSearchParams({ setup: '1' });
                if (tenant) params.set('tenant', tenant);
                router.replace(`/login?${params.toString()}`);
            })
            .catch(() => {
                setError('Link de ativação inválido ou expirado. Solicite um novo link.');
            });
    }, [searchParams, router]);

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center p-8">
                <div className="w-full max-w-md space-y-4 text-center">
                    <div className="bg-secondary ring-destructive/30 rounded-xl p-6 ring-1">
                        <p className="text-destructive text-sm font-medium">{error}</p>
                    </div>
                    <a href="/login" className="text-accent text-sm hover:opacity-80">
                        Voltar ao início
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                <p className="text-muted-foreground text-sm">Ativando sua conta…</p>
            </div>
        </div>
    );
}
