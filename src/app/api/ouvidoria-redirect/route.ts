import { firebaseRefreshToken } from '@/api/auth';
import { isOuvidoriaTenant } from '@/lib/auth/auth.utils';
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

    // isOuvidoriaTenant (não hasOuvidoriaPlan): esta rota é chamada tanto pelo
    // funcionário da ouvidoria (tenant único, já vem auto-selecionado como
    // currentTenantId) quanto pelo internal admin que selecionou o tenant ouvidoria
    // no seletor — hasOuvidoriaPlan bloquearia esse segundo caso de propósito.
    if (!isOuvidoriaTenant(session.tenants, session.currentTenantId)) {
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

    // Token vai no fragmento da URL (#token=...), não na query string: o
    // navegador nunca envia o fragmento ao servidor, então o ID token do
    // Firebase não vaza pra logs de acesso nem trafega entre domínios ao
    // atravessar de web.presencia.com.br pra ouvidoria.presencia.com.br.
    // A página /sso-callback do destino lê o fragmento no cliente.
    const callbackUrl = new URL('/sso-callback', clientEnv.NEXT_PUBLIC_OUVIDORIA_DOMAIN);
    callbackUrl.hash = `token=${freshToken}`;

    return NextResponse.redirect(callbackUrl.toString(), { status: 302 });
}
