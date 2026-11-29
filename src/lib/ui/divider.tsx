/**
 * Divisor horizontal que esmaece nas duas bordas.
 *
 * @module divider
 * @author presencia.com.br
 */

import { cn } from '@/lib/ui/_utils/cn';

export function Divider({ className }: { className?: string }) {
    return (
        <div
            role="separator"
            className={cn(
                'via-border h-px bg-linear-to-r from-transparent to-transparent',
                className,
            )}
        />
    );
}
