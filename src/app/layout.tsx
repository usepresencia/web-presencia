/**
 * Layout raiz da aplicação com provedores de autenticação e queries.
 *
 * @module RootLayout
 * @author presencia.com.br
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

const appUrl = 'https://web.presencia.com.br';
const ogImage = '/og/og-presencia.png';

export const metadata: Metadata = {
    metadataBase: new URL(appUrl),
    title: 'Presencia',
    description: 'Sistema de gestão de agendamentos',
    openGraph: {
        title: 'Presencia',
        description: 'Sistema de gestão de agendamentos',
        siteName: 'Presencia',
        locale: 'pt_BR',
        type: 'website',
        url: appUrl,
        images: [
            {
                url: ogImage,
                width: 1200,
                height: 630,
                alt: 'Presencia',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Presencia',
        description: 'Sistema de gestão de agendamentos',
        images: [ogImage],
    },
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
