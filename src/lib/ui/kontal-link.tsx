/**
 * Link de acesso ao Kontal na identidade visual da marca: fundo preto, símbolo e texto verdes.
 *
 * @module kontal-link
 * @author presencia.com.br
 */

import type { ReactNode } from 'react';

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

type KontalLinkProps = {
    href: string;
    children: ReactNode;
    className?: string;
    markClassName?: string;
};

/** Link que abre o Kontal em nova aba; usa <a> nativa porque a rota redireciona para outra origem. */
export function KontalLink({ href, children, className, markClassName }: KontalLinkProps) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
                'bg-kontal-ink text-kontal-accent focus-visible:ring-kontal-accent hover:bg-kontal-ink-raised flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                className,
            )}
        >
            <KontalLogoMark className={markClassName} />
            {children}
        </a>
    );
}
