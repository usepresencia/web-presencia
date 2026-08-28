/**
 * Página de login com carrossel de mensagens e formulário de acesso.
 *
 * @module LoginPage
 * @author presencia.com.br
 */
import { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { LoginCarousel, type LoginMessage } from './_components/LoginCarousel';
import { LoginRightPanel } from './_components/LoginRightPanel';
import loginMessages from './_data/login-messages.json';

const messages: LoginMessage[] = loginMessages as LoginMessage[];

export const metadata: Metadata = {
    title: 'Bem-vindo | Presencia',
    description: 'Acesse sua conta Presencia',
};

export default function LoginPage() {
    const currentYear = new Date().getFullYear();
    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <div className="bg-background hidden w-full flex-col justify-center p-8 md:flex md:w-1/2 md:p-12 lg:p-16">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-12 flex items-center gap-3">
                        <Image
                            src="/image/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            width={40}
                            height={40}
                            quality={100}
                            priority
                            className="h-10 w-10 shrink-0 object-contain"
                        />
                        <span className="text-foreground text-2xl font-bold tracking-tight">
                            Presencia
                        </span>
                    </div>

                    <LoginCarousel messages={messages} />

                    <div className="text-muted-foreground mt-auto pt-12 text-sm">
                        © {currentYear} Inc. Todos os direitos reservados.
                    </div>
                </div>
            </div>

            <div className="shadow-card bg-card flex w-full flex-1 items-center justify-center rounded-t-2xl p-8 md:w-1/2 md:rounded-t-none md:rounded-l-2xl md:p-12 lg:p-16">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex items-center justify-center gap-3 md:hidden">
                        <Image
                            src="/image/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            width={36}
                            height={36}
                            quality={100}
                            priority
                            className="h-9 w-9 shrink-0 object-contain"
                        />
                        <span className="text-foreground text-xl font-bold tracking-tight">
                            Presencia
                        </span>
                    </div>

                    <Suspense
                        fallback={
                            <div className="flex w-full items-center justify-center py-12">
                                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                            </div>
                        }
                    >
                        <LoginRightPanel />
                    </Suspense>
                </div>
            </div>
        </div>
    );
}
