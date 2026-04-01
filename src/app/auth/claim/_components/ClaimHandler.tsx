/**
 * Processa o custom token enviado pelo módulo de billing via /auth/claim?token=...
 * Autentica no Firebase, cria a sessão e redireciona para o fluxo de setup de senha.
 *
 * @module ClaimHandler
 * @author agendaflow.com.br
 */

'use client';

import { authService } from '@/lib/auth/auth.service';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export function ClaimHandler() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const existing = authService.checkSession();
        if (existing) {
            router.replace('/dashboard');
            return;
        }

        const token = searchParams.get('token');

        if (!token) {
            setError('Token de ativação não encontrado. Verifique o link e tente novamente.');
            return;
        }

        authService
            .activateWithToken(token)
            .then(() => {
                // Sessão criada com isFirstLogin: true.
                // LoginRightPanel vai exibir SetupPasswordForm automaticamente.
                router.replace('/login');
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
                    <a
                        href="https://use.agendaflow.com.br"
                        className="text-accent text-sm hover:opacity-80"
                    >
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
