import { clearSessionCookies } from '@/lib/auth/session';
import { getSiteOrigin } from '@/lib/config/siteOrigin';
import { type NextRequest, NextResponse } from 'next/server';

// Cross-app logout entrypoint: reachable via a plain browser navigation (unlike
// logoutAction, which is a Server Action only invocable from within this app's own
// React tree). Other apps in the ecosystem (ouvidoria-municipal, admin) navigate
// here directly so their own "sign out" also clears the shared login session,
// instead of just their own local session cookie.
export async function GET(request: NextRequest) {
    await clearSessionCookies();
    return NextResponse.redirect(new URL('/login', getSiteOrigin(request)));
}
