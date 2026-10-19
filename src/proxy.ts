// src/middleware.ts
import { serverEnv } from '@/lib/config/env.server';
import { FIREBASE_TOKEN_BASE_URL } from '@/lib/config/firebaseEmulator';
import { type NextRequest, NextResponse } from 'next/server';

const COOKIE_AUTH = 'presencia-auth';
const COOKIE_REFRESH = 'presencia-refresh';
const FIREBASE_TOKEN_URL = `${FIREBASE_TOKEN_BASE_URL}/token?key=${serverEnv.FIREBASE_API_KEY}`;

function decodeJwtPayload(token: string): { exp?: number } {
    try {
        const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(b64)) as { exp?: number };
    } catch {
        return {};
    }
}

function isTokenExpiredSoon(token: string): boolean {
    const { exp } = decodeJwtPayload(token);
    if (!exp) return true;
    // Refresh if token expires within 5 minutes
    return exp * 1000 < Date.now() + 5 * 60 * 1000;
}

async function refreshToken(
    refreshTokenValue: string,
): Promise<{ id_token: string; refresh_token: string } | null> {
    try {
        const res = await fetch(FIREBASE_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshTokenValue)}`,
        });
        if (!res.ok) return null;
        return res.json() as Promise<{ id_token: string; refresh_token: string }>;
    } catch {
        return null;
    }
}

const COOKIE_BASE = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
};

export async function proxy(req: NextRequest): Promise<NextResponse> {
    const authToken = req.cookies.get(COOKIE_AUTH)?.value;
    const refresh = req.cookies.get(COOKIE_REFRESH)?.value;

    // No credentials at all — redirect to login
    if (!authToken && !refresh) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    // Token still valid — pass through
    if (authToken && !isTokenExpiredSoon(authToken)) {
        return NextResponse.next();
    }

    // Token expired or missing — try refresh
    if (!refresh) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const refreshed = await refreshToken(refresh);
    if (!refreshed) {
        const res = NextResponse.redirect(new URL('/login', req.url));
        res.cookies.delete(COOKIE_AUTH);
        res.cookies.delete(COOKIE_REFRESH);
        return res;
    }

    const res = NextResponse.next();
    res.cookies.set(COOKIE_AUTH, refreshed.id_token, COOKIE_BASE);
    res.cookies.set(COOKIE_REFRESH, refreshed.refresh_token, COOKIE_BASE);
    return res;
}

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/agenda/:path*',
        '/contatos/:path*',
        '/servicos/:path*',
        '/expediente/:path*',
        '/presencia/:path*',
        '/painel-presencia/:path*',
        '/meu-perfil/:path*',
        '/configuracoes/:path*',
    ],
};
