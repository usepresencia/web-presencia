import { getSession } from '@/lib/auth/session';
import { clientEnv } from '@/lib/config/env.client';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(new URL('/login', request.nextUrl.origin));
    }

    // Require an explicit INTERNAL_ADMIN or INTERNAL_SUPPORT platformRole.
    // isInternalUser() has a fallback for stale cookies (isPlatformUser without platformRole)
    // that would incorrectly admit INTERNAL_BILLING users whose pre-deploy sessions lack the field.
    const role = session.user.platformRole;
    if (role !== 'INTERNAL_ADMIN' && role !== 'INTERNAL_SUPPORT') {
        return new Response('Forbidden', { status: 403 });
    }

    if (!clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN) {
        return new Response('NEXT_PUBLIC_ADMIN_DOMAIN não configurado', { status: 503 });
    }

    const callbackUrl = new URL('/api/auth/callback', clientEnv.NEXT_PUBLIC_ADMIN_DOMAIN);
    callbackUrl.searchParams.set('token', session.token);

    return NextResponse.redirect(callbackUrl.toString(), { status: 302 });
}
