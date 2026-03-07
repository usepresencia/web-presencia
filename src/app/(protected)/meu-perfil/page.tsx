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
        <Suspense
            fallback={
                <div className="bg-muted flex h-full items-center justify-center">Carregando…</div>
            }
        >
            <MeuPerfilContent />
        </Suspense>
    );
}
