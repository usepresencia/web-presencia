import { firebaseRefreshToken } from '@/api/auth';
import { hasOuvidoriaPlan } from '@/lib/auth/auth.utils';
import { COOKIE_REFRESH, getSession } from '@/lib/auth/session';
import { clientEnv } from '@/lib/config/env.client';
import { getSiteOrigin } from '@/lib/config/siteOrigin';
import { cookies } from 'next/headers';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(new URL('/login', getSiteOrigin(request)));
    }

    if (!hasOuvidoriaPlan(session.user, session.tenants)) {
        return new Response('Forbidden', { status: 403 });
    }

    if (!clientEnv.NEXT_PUBLIC_OUVIDORIA_DOMAIN) {
        return new Response('Serviço temporariamente indisponível.', { status: 503 });
    }

    // Firebase idTokens expire in 1h but the session cookie lives 7 days.
    // Always refresh before handing the token to the ouvidoria app to avoid auth failures.
    let freshToken = session.token;
    try {
        const store = await cookies();
        const refreshToken = store.get(COOKIE_REFRESH)?.value;
        if (refreshToken) {
            const result = await firebaseRefreshToken(refreshToken);
            freshToken = result.id_token;
        }
    } catch {
        // If refresh fails, fall through with the existing token.
        // The ouvidoria app will reject it if it's expired.
    }

    const callbackUrl = new URL('/api/auth/callback', clientEnv.NEXT_PUBLIC_OUVIDORIA_DOMAIN);
    callbackUrl.searchParams.set('token', freshToken);

    return NextResponse.redirect(callbackUrl.toString(), { status: 302 });
}
