/**
 * Página de login com carrossel de mensagens e formulário de acesso.
 *
 * @module LoginPage
 * @author agendaflow.com.br
 */
import { LoginCarousel, type LoginMessage } from './_components/LoginCarousel';
import { LoginRightPanel } from './_components/LoginRightPanel';
import loginMessages from './_data/login-messages.json';
import { Metadata } from 'next';
import Image from 'next/image';

const messages: LoginMessage[] = loginMessages as LoginMessage[];

export const metadata: Metadata = {
    title: 'Login - AgendaFlow',
    description: 'Acesse sua conta AgendaFlow',
};

export default function LoginPage() {
    const currentYear = new Date().getFullYear();
    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <div className="hidden w-full flex-col justify-center bg-background p-8 md:flex md:w-1/2 md:p-12 lg:p-16">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-12">
                        <Image
                            src="/logo-vertical-v1.0.png"
                            alt="AgendaFlow"
                            width={480}
                            height={160}
                            quality={100}
                            priority
                            className="h-auto w-full max-w-[240px] object-contain"
                        />
                    </div>

                    <LoginCarousel messages={messages} />

                    <div className="mt-auto pt-12 text-sm text-muted-foreground">
                        ©  {currentYear} Inc. Todos os direitos reservados.
                    </div>
                </div>
            </div>

            <div className="flex flex-1 w-full items-center justify-center rounded-t-2xl shadow-card bg-card p-8 md:w-1/2 md:rounded-l-2xl md:rounded-t-none md:p-12 lg:p-16">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex justify-center md:hidden">
                        <Image
                            src="/logo-vertical-v1.0.png"
                            alt="AgendaFlow"
                            width={400}
                            height={134}
                            quality={100}
                            priority
                            className="h-auto w-full max-w-[200px] object-contain"
                        />
                    </div>

                    <LoginRightPanel />
                </div>
            </div>
        </div>
    );
}
