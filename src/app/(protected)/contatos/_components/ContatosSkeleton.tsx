/**
 * Esqueleto de carregamento para a grade de cards de contatos.
 *
 * @module ContatosSkeleton
 * @author agendaflow.com.br
 */
'use client';

export function ContatosSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="border-border-light rounded-xl border bg-white p-6">
                    <div className="mb-4 flex items-center gap-4">
                        <div className="bg-muted h-16 w-16 animate-pulse rounded-full" />
                        <div className="flex-1 space-y-2">
                            <div className="bg-muted h-5 w-32 animate-pulse rounded" />
                            <div className="bg-muted h-4 w-16 animate-pulse rounded" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="bg-muted h-4 w-full animate-pulse rounded" />
                        <div className="bg-muted h-4 w-3/4 animate-pulse rounded" />
                    </div>
                    <div className="mt-4 flex gap-2">
                        <div className="bg-muted h-6 w-16 animate-pulse rounded-full" />
                        <div className="bg-muted h-6 w-20 animate-pulse rounded-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
