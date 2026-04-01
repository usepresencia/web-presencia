/**
 * Rota de ativação via custom token do billing: /auth/claim?token=...
 *
 * O módulo externo de billing redireciona para cá após a ativação bem-sucedida.
 * O token é um Firebase Custom Token com claims do usuário ativado.
 *
 * @module ClaimPage
 * @author agendaflow.com.br
 */

import { Suspense } from 'react';
import { ClaimHandler } from './_components/ClaimHandler';

export default function ClaimPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                </div>
            }
        >
            <ClaimHandler />
        </Suspense>
    );
}
