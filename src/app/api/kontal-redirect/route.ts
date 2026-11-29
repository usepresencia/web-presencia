import { canAccessKontal } from '@/lib/auth/auth.utils';
import { getSession } from '@/lib/auth/session';
import { buildFragmentCallbackUrl, refreshIdToken } from '@/lib/auth/sso-redirect';
import { clientEnv } from '@/lib/config/env.client';
import { serverEnv } from '@/lib/config/env.server';
import { getSiteOrigin } from '@/lib/config/siteOrigin';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(new URL('/login?next=kontal', getSiteOrigin(request)));
    }

    if (!clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN) {
        return new Response('Serviço temporariamente indisponível.', { status: 503 });
    }

    // O ID token vence em 1h e o cookie de sessão dura 7 dias: renova antes de entregar ao Kontal.
    const token = await refreshIdToken(session.token);
    if (!canAccessKontal(session.user)) {
        // A api-kontal só abre a sessão para membros ativos ou destinatários de convite válido.
        if (!serverEnv.KONTAL_API_URL)
            return new Response('Serviço temporariamente indisponível.', { status: 503 });
        try {
            const access = await fetch(
                `${serverEnv.KONTAL_API_URL.replace(/\/$/, '')}/auth/session`,
                {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
                    cache: 'no-store',
                    signal: AbortSignal.timeout(10_000),
                },
            );
            if (access.status === 401 || access.status === 403)
                return new Response('Forbidden', { status: 403 });
            if (!access.ok)
                return new Response('Serviço temporariamente indisponível.', { status: 503 });
        } catch {
            return new Response('Serviço temporariamente indisponível.', { status: 503 });
        }
    }
    const callbackUrl = buildFragmentCallbackUrl(
        clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN,
        '/sso-callback',
        token,
    );

    return NextResponse.redirect(callbackUrl, { status: 302 });
}
