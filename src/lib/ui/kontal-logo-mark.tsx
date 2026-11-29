/**
 * Símbolo do Kontal.
 *
 * @module kontal-logo-mark
 * @author presencia.com.br
 */

import { cn } from '@/lib/ui/_utils/cn';

/** Símbolo do Kontal: os dois losangos. */
export function KontalLogoMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 40 32"
            className={cn('h-4 w-5 shrink-0 fill-current', className)}
            aria-hidden="true"
        >
            <polygon points="12,0 40,0 28,12 0,12" />
            <polygon points="12,20 40,20 28,32 0,32" />
        </svg>
    );
}
