/**
 * Skeleton de carregamento para o painel Presencia.
 *
 * @module PainelPresenciaSkeleton
 * @author agendaflow.com.br
 */
'use client';

export function PainelPresenciaSkeleton() {
    return (
        <div className="flex h-full flex-col bg-muted">
            <div className="border-b border-border-light bg-white px-8 py-6">
                <div className="h-8 w-48 animate-pulse rounded bg-muted" />
                <div className="mt-2 h-4 w-72 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">Carregando perfil...</p>
            </div>
        </div>
    );
}
