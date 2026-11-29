/**
 * Botão de acesso ao Kontal na identidade visual da marca: fundo preto, símbolo e texto verdes.
 *
 * @module kontal-access-button
 * @author presencia.com.br
 */

'use client';

import { KontalAccessDialog } from '@/lib/ui/kontal-access-dialog';
import { KontalLogoMark } from '@/lib/ui/kontal-logo-mark';
import { type ReactNode, useState } from 'react';

type KontalAccessButtonProps = {
    children: ReactNode;
    markClassName?: string;
};

/** Abre o aviso do novo acesso ao Kontal. */
export function KontalAccessButton({ children, markClassName }: KontalAccessButtonProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="bg-kontal-ink text-kontal-accent focus-visible:ring-kontal-accent hover:bg-kontal-ink-raised flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
                <KontalLogoMark className={markClassName} />
                {children}
            </button>
            {open && <KontalAccessDialog onClose={() => setOpen(false)} />}
        </>
    );
}
