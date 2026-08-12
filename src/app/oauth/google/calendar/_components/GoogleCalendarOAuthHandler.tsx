// src/app/oauth/google/calendar/_components/GoogleCalendarOAuthHandler.tsx
'use client';

import { showToast } from '@/lib/errors/handler';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

export function GoogleCalendarOAuthHandler() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const hasRunRef = useRef(false);

    useEffect(() => {
        if (hasRunRef.current) return;
        hasRunRef.current = true;

        const hasError = searchParams.get('error') === 'true';

        showToast(
            hasError
                ? {
                      title: 'Não foi possível conectar',
                      message: 'Falha ao conectar o Google Calendar. Tente novamente.',
                      variant: 'error',
                  }
                : {
                      title: 'Google Calendar conectado',
                      message: 'Sua agenda foi conectada com sucesso.',
                      variant: 'success',
                  },
        );

        router.replace('/configuracoes/calendario');
    }, [searchParams, router]);

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                <p className="text-muted-foreground text-sm">Finalizando conexão…</p>
            </div>
        </div>
    );
}
