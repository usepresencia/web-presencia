import type { NextRequest } from 'next/server';
import { serverEnv } from './env.server';

// APP_DOMAIN must be set in production (e.g. web.presencia.com.br, no scheme). Without it,
// redirects fall back to request.nextUrl.origin, which resolves to the internal VPS address
// (0.0.0.0:3000) since Traefik doesn't forward x-forwarded-host in a way Node's raw HTTP
// server picks up. Same class of bug already fixed in web-admin-console and ouvidoria-municipal.
export function getSiteOrigin(request: NextRequest): string {
    return serverEnv.APP_DOMAIN ? `https://${serverEnv.APP_DOMAIN}` : request.nextUrl.origin;
}
