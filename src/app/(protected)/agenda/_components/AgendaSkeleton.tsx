/**
 * Esqueleto de carregamento para a lista de agendamentos da agenda.
 *
 * @module AgendaSkeleton
 * @author agendaflow.com.br
 */
'use client';

import { Skeleton } from '@/lib/ui/Skeleton';

export function AgendaSkeleton() {
    return (
        <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
                <div
                    key={i}
                    className="flex gap-4 rounded-xl border border-primary/15 bg-card p-4 shadow-sm"
                >
                    <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-48" />
                        <div className="flex gap-3">
                            <Skeleton className="h-4 w-14" />
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-4 w-16" />
                        </div>
                    </div>
                    <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
                </div>
            ))}
        </div>
    );
}
