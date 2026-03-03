/**
 * Layout raiz da aplicação com provedores de autenticação e queries.
 *
 * @module RootLayout
 * @author agendaflow.com.br
 */
import { AuthProvider } from '@/lib/providers/AuthProvider';
import { QueryProvider } from '@/lib/providers/QueryProvider';
import { ToastProvider } from '@/lib/ui/ToastProvider';
import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
    variable: '--font-outfit',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: 'AgendaFlow - Gestor Audiência',
    description: 'Sistema de gestão de audiências',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body className={`${outfit.variable} font-sans antialiased`}>
                <QueryProvider>
                    <AuthProvider>
                        <ToastProvider />
                        {children}
                    </AuthProvider>
                </QueryProvider>
            </body>
        </html>
    );
}
