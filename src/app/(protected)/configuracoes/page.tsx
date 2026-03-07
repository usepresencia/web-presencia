/** Página de configurações gerais (integrações WhatsApp, calendário e notificações). */
import { Suspense } from 'react';
import { ConfiguracoesContent } from './_components/ConfiguracoesContent';

export default function ConfiguracoesPage() {
    return (
        <Suspense
            fallback={
                <div className="bg-muted flex h-full items-center justify-center">Carregando…</div>
            }
        >
            <ConfiguracoesContent />
        </Suspense>
    );
}
