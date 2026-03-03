/**
 * Página Meu Perfil do profissional.
 *
 * @module MeuPerfilPage
 * @author agendaflow.com.br
 */
import { Suspense } from 'react';
import { MeuPerfilContent } from './_components/MeuPerfilContent';

export default function MeuPerfilPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center bg-muted">Carregando…</div>}>
            <MeuPerfilContent />
        </Suspense>
    );
}
