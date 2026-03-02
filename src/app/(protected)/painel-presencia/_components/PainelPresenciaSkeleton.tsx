/**
 * Skeleton de carregamento para o painel Presencia.
 *
 * @module PainelPresenciaSkeleton
 * @author agendaflow.com.br
 */
'use client';

export function PainelPresenciaSkeleton() {
    return (
        <div className="bg-muted flex h-full flex-col">
            <div className="border-border-light border-b bg-white px-8 py-6">
                <div className="bg-muted h-8 w-48 animate-pulse rounded" />
                <div className="bg-muted mt-2 h-4 w-72 animate-pulse rounded" />
            </div>
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">Carregando perfil...</p>
            </div>
        </div>
    );
}
