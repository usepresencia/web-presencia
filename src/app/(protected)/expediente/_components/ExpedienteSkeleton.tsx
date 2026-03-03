/**
 * Skeleton de carregamento para a listagem de expediente por dia.
 *
 * @module ExpedienteSkeleton
 * @author agendaflow.com.br
 */
'use client';

import { Skeleton } from '@/lib/ui/Skeleton';

export function ExpedienteSkeleton() {
    return (
        <div className="max-w-3xl space-y-3">
            {Array.from({ length: 7 }).map((_, i) => (
                <div
                    key={i}
                    className="rounded-xl border border-primary/15 bg-card p-4 shadow-sm"
                >
                    <div className="grid grid-cols-[minmax(0,1fr)_7rem_minmax(0,2fr)_auto] items-center gap-4">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-9 w-full" />
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-5 w-5" />
                    </div>
                </div>
            ))}
        </div>
    );
}
