import { getSession } from '@/lib/auth/session';
import { NextResponse } from 'next/server';

export async function GET() {
    const session = await getSession();

    if (!session) {
        return NextResponse.redirect(
            new URL('/login', process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
        );
    }

    // Require an explicit INTERNAL_ADMIN or INTERNAL_SUPPORT platformRole.
    // isInternalUser() has a fallback for stale cookies (isPlatformUser without platformRole)
    // that would incorrectly admit INTERNAL_BILLING users whose pre-deploy sessions lack the field.
    const role = session.user.platformRole;
    if (role !== 'INTERNAL_ADMIN' && role !== 'INTERNAL_SUPPORT') {
        return new Response('Forbidden', { status: 403 });
    }

    const adminDomain = process.env.NEXT_PUBLIC_ADMIN_DOMAIN ?? 'https://admin.presencia.com.br';
    const callbackUrl = new URL('/api/auth/callback', adminDomain);
    callbackUrl.searchParams.set('token', session.token);

    return NextResponse.redirect(callbackUrl.toString(), { status: 302 });
}
