'use client';

import { useSearchParams } from 'next/navigation';
import { EmailAction } from './EmailAction';
import { ResetPasswordAction } from './ResetPasswordAction';

function InvalidLink() {
    return (
        <div className="flex min-h-screen items-center justify-center p-8">
            <div className="w-full max-w-md space-y-4 text-center">
                <div className="bg-secondary ring-destructive/30 rounded-xl p-6 ring-1">
                    <p className="text-destructive text-sm font-medium">
                        Link inválido. Verifique o link recebido por e-mail e tente novamente.
                    </p>
                </div>
                <a
                    href="/login"
                    className="text-primary hover:text-primary/80 text-sm transition-colors"
                >
                    Voltar ao login
                </a>
            </div>
        </div>
    );
}

export function ActionHandler() {
    const searchParams = useSearchParams();
    const mode = searchParams.get('mode') ?? '';
    const oobCode = searchParams.get('oobCode') ?? '';

    if (!oobCode || !mode) return <InvalidLink />;

    if (mode === 'resetPassword') return <ResetPasswordAction oobCode={oobCode} />;

    if (mode === 'verifyEmail' || mode === 'recoverEmail') {
        return <EmailAction mode={mode} oobCode={oobCode} />;
    }

    return <InvalidLink />;
}
