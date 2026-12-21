import { hasEnterprisePlan } from '@/lib/auth/auth.utils';
import { getSession } from '@/lib/auth/session';
import { buildFragmentCallbackUrl, refreshIdToken } from '@/lib/auth/sso-redirect';
import { clientEnv } from '@/lib/config/env.client';
import { getSiteOrigin } from '@/lib/config/siteOrigin';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * Leva o cliente do plano Enterprise ao admin, que abre direto na aba de formulários do tenant dele.
 * O admin confere o plano de novo na api-presencia; esta checagem só evita mandar quem não é Enterprise.
 */
export async function GET(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(new URL('/login', getSiteOrigin(request)));
    }

    if (!hasEnterprisePlan(session.user, session.tenants)) {
        return new Response('Forbidden', { status: 403 });
    }

    if (!clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN) {
        return new Response('Serviço temporariamente indisponível.', { status: 503 });
    }

    // O ID token vence em 1h e o cookie de sessão dura 7 dias: renova antes de entregar ao admin.
    const token = await refreshIdToken(session.token);
    // O token vai no fragmento (#token=...): o navegador não o envia a servidores nem a logs.
    const callbackUrl = buildFragmentCallbackUrl(
        clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN,
        '/sso-callback',
        token,
    );

    return NextResponse.redirect(callbackUrl, { status: 302 });
}
