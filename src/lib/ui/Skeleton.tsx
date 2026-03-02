/**
 * Componente de placeholder animado para estados de carregamento.
 *
 * @module Skeleton
 * @author agendaflow.com.br
 */
import { cn } from '@/lib/ui/_utils/cn';

export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-muted',
                className,
            )}
            aria-hidden
        />
    );
}
