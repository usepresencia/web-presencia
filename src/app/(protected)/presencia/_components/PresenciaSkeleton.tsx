/**
 * Skeleton de carregamento do Presencia para a sidebar.
 *
 * @module PresenciaSkeleton
 * @author agendaflow.com.br
 */

'use client';

export function PresenciaSkeleton() {
    return (
        <div className="border-border-light flex h-full w-80 flex-col border-r bg-white">
            <div className="border-border-light space-y-4 border-b p-4">
                <div className="bg-muted h-6 w-32 animate-pulse rounded" />
                <div className="bg-muted h-10 w-full animate-pulse rounded-lg" />
            </div>
            <div className="flex-1 space-y-3 p-4">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="bg-muted h-16 animate-pulse rounded-lg" />
                ))}
            </div>
        </div>
    );
}
