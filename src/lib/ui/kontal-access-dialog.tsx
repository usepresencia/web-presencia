/**
 * Aviso do novo jeito de acessar o Kontal, pelo login central.
 *
 * @module kontal-access-dialog
 * @author presencia.com.br
 */

'use client';

import { clientEnv } from '@/lib/config/env.client';
import { useAuth } from '@/lib/providers/AuthProvider';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
} from '@/lib/ui/alert-dialog';
import { Divider } from '@/lib/ui/divider';
import { KontalLogoMark } from '@/lib/ui/kontal-logo-mark';
import { ArrowRight, Check, X } from 'lucide-react';

const BENEFITS = [
    'Seu acesso continua o mesmo.',
    'Seus dados permanecem seguros.',
    'Todos os ambientes em um só lugar.',
];

const kontalLoginUrl = (): string | null =>
    clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN
        ? new URL('/api/auth/login', clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN).href
        : null;

type KontalAccessDialogProps = {
    /** Sem outro ambiente para onde voltar: não fecha e oferece apenas seguir ou sair. */
    required?: boolean;
    onClose?: () => void;
};

export function KontalAccessDialog({ required = false, onClose }: KontalAccessDialogProps) {
    const { logout } = useAuth();
    const url = kontalLoginUrl();

    return (
        <AlertDialog open onOpenChange={open => !open && !required && onClose?.()}>
            <AlertDialogContent
                onEscapeKeyDown={event => required && event.preventDefault()}
                className="max-w-lg gap-0 rounded-2xl p-0"
            >
                <div className="space-y-5 p-6 sm:p-8">
                    <div className="flex items-center gap-4">
                        <span className="bg-kontal-accent text-kontal-ink flex size-12 shrink-0 items-center justify-center rounded-xl">
                            <KontalLogoMark className="h-5 w-6" />
                        </span>
                        <p className="text-muted-foreground flex-1 text-sm font-semibold">
                            Kontal · Um novo jeito de acessar
                        </p>
                        {!required && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Fechar"
                                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring self-start rounded-md p-1 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <X className="size-5" aria-hidden="true" />
                            </button>
                        )}
                    </div>
                    <AlertDialogTitle className="text-foreground text-2xl font-bold tracking-tight">
                        Estamos evoluindo para facilitar o seu dia a dia!
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-base leading-relaxed">
                        Sempre trabalhamos para tornar sua experiência com a Presencia ainda melhor.
                        Por isso, reunimos nossos acessos em um só lugar: agora você utiliza o mesmo
                        e-mail e senha para acessar todos os nossos ambientes.
                    </AlertDialogDescription>
                    <p className="text-muted-foreground text-base leading-relaxed">
                        Mais praticidade para você, com a mesma confiança de sempre.
                    </p>
                    <ul className="space-y-3">
                        {BENEFITS.map(benefit => (
                            <li key={benefit} className="text-foreground flex items-center gap-3">
                                <span className="bg-kontal-accent/20 flex size-6 shrink-0 items-center justify-center rounded-full">
                                    <Check className="size-3.5" aria-hidden="true" />
                                </span>
                                {benefit}
                            </li>
                        ))}
                    </ul>
                </div>
                <Divider />
                <div className="space-y-3 p-6 sm:px-8">
                    {url ? (
                        <a
                            href={url}
                            onClick={onClose}
                            {...(!required && { target: '_blank', rel: 'noopener noreferrer' })}
                            className="bg-kontal-accent text-kontal-ink focus-visible:ring-kontal-ink flex w-full items-center justify-center gap-3 rounded-xl px-4 py-3.5 font-semibold transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            Acessar nova versão
                            <ArrowRight className="size-5" aria-hidden="true" />
                        </a>
                    ) : (
                        <p role="alert" className="text-destructive text-center text-sm">
                            Serviço temporariamente indisponível.
                        </p>
                    )}
                    {required && (
                        <button
                            type="button"
                            onClick={() => logout()}
                            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring w-full rounded-md py-1 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
                        >
                            Sair
                        </button>
                    )}
                    <p className="text-muted-foreground pt-2 text-center text-xs">
                        © {new Date().getFullYear()} Grupo Presencia. Todos os direitos reservados.
                    </p>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
