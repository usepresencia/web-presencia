import { canAccessKontal } from '@/lib/auth/auth.utils';
import { getSession } from '@/lib/auth/session';
import { buildFragmentCallbackUrl, refreshIdToken } from '@/lib/auth/sso-redirect';
import { clientEnv } from '@/lib/config/env.client';
import { getSiteOrigin } from '@/lib/config/siteOrigin';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(new URL('/login', getSiteOrigin(request)));
    }

    // canAccessKontal exige platformRole explícito, sem o fallback de cookies antigos de isInternalUser.
    if (!canAccessKontal(session.user)) {
        return new Response('Forbidden', { status: 403 });
    }

    if (!clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN) {
        return new Response('Serviço temporariamente indisponível.', { status: 503 });
    }

    // O ID token vence em 1h e o cookie de sessão dura 7 dias: renova antes de entregar ao Kontal.
    const token = await refreshIdToken(session.token);
    const callbackUrl = buildFragmentCallbackUrl(
        clientEnv.NEXT_PUBLIC_KONTAL_DOMAIN,
        '/sso-callback',
        token,
    );

    return NextResponse.redirect(callbackUrl, { status: 302 });
}
