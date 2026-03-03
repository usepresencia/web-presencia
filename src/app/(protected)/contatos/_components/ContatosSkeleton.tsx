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
                <div
                    key={i}
                    className="rounded-xl border border-border-light bg-white p-6"
                >
                    <div className="mb-4 flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-muted animate-pulse" />
                        <div className="flex-1 space-y-2">
                            <div className="h-5 w-32 rounded bg-muted animate-pulse" />
                            <div className="h-4 w-16 rounded bg-muted animate-pulse" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="h-4 w-full rounded bg-muted animate-pulse" />
                        <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                    </div>
                    <div className="mt-4 flex gap-2">
                        <div className="h-6 w-16 rounded-full bg-muted animate-pulse" />
                        <div className="h-6 w-20 rounded-full bg-muted animate-pulse" />
                    </div>
                </div>
            ))}
        </div>
    );
}
