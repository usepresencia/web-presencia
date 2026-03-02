/**
 * Skeleton de carregamento do Presencia para a sidebar.
 *
 * @module PresenciaSkeleton
 * @author agendaflow.com.br
 */

'use client';

export function PresenciaSkeleton() {
    return (
        <div className="flex h-full w-80 flex-col border-r border-border-light bg-white">
            <div className="p-4 border-b border-border-light space-y-4">
                <div className="h-6 w-32 rounded bg-muted animate-pulse" />
                <div className="h-10 w-full rounded-lg bg-muted animate-pulse" />
            </div>
            <div className="flex-1 p-4 space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
                ))}
            </div>
        </div>
    );
}
