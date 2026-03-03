/** Página de configurações gerais (integrações WhatsApp, calendário e notificações). */
import { Suspense } from 'react';
import { ConfiguracoesContent } from './_components/ConfiguracoesContent';

export default function ConfiguracoesPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center bg-muted">Carregando…</div>}>
            <ConfiguracoesContent />
        </Suspense>
    );
}
