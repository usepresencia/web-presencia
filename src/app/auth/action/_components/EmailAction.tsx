'use client';

import { applyActionCodeAction } from '@/actions/auth';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface Props {
    mode: 'verifyEmail' | 'recoverEmail';
    oobCode: string;
}

type State = 'applying' | 'success' | 'error';

const labels: Record<Props['mode'], { title: string; success: string }> = {
    verifyEmail: {
        title: 'Verificando e-mail…',
        success: AuthMessages.emailVerifiedSuccess,
    },
    recoverEmail: {
        title: 'Restaurando endereço de e-mail…',
        success: AuthMessages.emailRecoveredSuccess,
    },
};

export function EmailAction({ mode, oobCode }: Props) {
    const [state, setState] = useState<State>('applying');
    const [errorMessage, setErrorMessage] = useState('');
    const hasApplied = useRef(false);

    useEffect(() => {
        if (hasApplied.current) return;
        hasApplied.current = true;

        applyActionCodeAction(oobCode)
            .then(result => {
                if (result.success) {
                    setState('success');
                } else {
                    setErrorMessage(result.error ?? AuthMessages.invalidActionCode);
                    setState('error');
                }
            })
            .catch(() => {
                setErrorMessage(AuthMessages.invalidActionCode);
                setState('error');
            });
    }, [oobCode]);

    if (state === 'applying') {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                    <p className="text-muted-foreground text-sm">{labels[mode].title}</p>
                </div>
            </div>
        );
    }

    if (state === 'error') {
        return (
            <div className="flex min-h-screen items-center justify-center p-8">
                <div className="w-full max-w-md space-y-4 text-center">
                    <div className="bg-secondary ring-destructive/30 rounded-xl p-6 ring-1">
                        <p className="text-destructive text-sm font-medium">{errorMessage}</p>
                    </div>
                    <Link
                        href="/login"
                        className="text-primary hover:text-primary/80 text-sm transition-colors"
                    >
                        Voltar ao login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-8">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                        {mode === 'verifyEmail' ? 'E-mail verificado!' : 'E-mail restaurado!'}
                    </h2>
                    <p className="text-muted-foreground mt-2 text-sm">{labels[mode].success}</p>
                </div>
                <Link
                    href="/login"
                    className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    Ir para o login
                </Link>
            </div>
        </div>
    );
}
