import { firebaseRefreshToken } from '@/api/auth';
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

    // Require an explicit INTERNAL_ADMIN, INTERNAL_SUPPORT or COPYWRITE platformRole.
    // isInternalUser() has a fallback for stale cookies (isPlatformUser without platformRole)
    // that would incorrectly admit INTERNAL_BILLING users whose pre-deploy sessions lack the field.
    const role = session.user.platformRole;
    if (role !== 'INTERNAL_ADMIN' && role !== 'INTERNAL_SUPPORT' && role !== 'COPYWRITE') {
        return new Response('Forbidden', { status: 403 });
    }

    if (!clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN) {
        return new Response('Serviço temporariamente indisponível.', { status: 503 });
    }

    // Firebase idTokens expire in 1h but the session cookie lives 7 days.
    // Always refresh before handing the token to the admin app to avoid auth failures.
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
        // The admin app will reject it if it's expired.
    }

    // Token vai no fragmento da URL (#token=...), não na query string: o
    // navegador nunca envia o fragmento ao servidor, então o ID token do
    // Firebase não vaza pra logs de acesso nem trafega entre domínios ao
    // atravessar de web.presencia.com.br pra admin.presencia.com.br. A
    // página /sso-callback do destino lê o fragmento no cliente.
    const callbackUrl = new URL('/sso-callback', clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN);
    callbackUrl.hash = `token=${freshToken}`;

    return NextResponse.redirect(callbackUrl.toString(), { status: 302 });
}
