/**
 * Selo "verificado": círculo azul com check + rótulo. Usado pra sinalizar
 * integrações oficiais (ex: API Oficial WhatsApp). Mesmo padrão do
 * ouvidoria-municipal (lib/_components/ui/verified-badge.tsx).
 *
 * @module lib/ui/verified-badge
 * @author presencia.com.br
 */

import { cn } from '@/lib/ui/_utils/cn';
import { Check } from 'lucide-react';

export function VerifiedBadge({ label, size = 'md' }: { label: string; size?: 'sm' | 'md' }) {
    const badgeSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
    const iconSize = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';
    return (
        <span className="inline-flex items-center gap-1.5">
            <span
                className={cn('bg-info flex items-center justify-center rounded-full', badgeSize)}
            >
                <Check className={cn('text-info-foreground', iconSize)} strokeWidth={3} />
            </span>
            {label}
        </span>
    );
}
