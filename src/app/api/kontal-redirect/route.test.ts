import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';
const { getSession, refreshIdToken, clientEnv, serverEnv, canAccessKontal } = vi.hoisted(() => ({
    getSession: vi.fn(),
    refreshIdToken: vi.fn(),
    canAccessKontal: vi.fn(),
    clientEnv: { NEXT_PUBLIC_KONTAL_DOMAIN: 'https://app.kontal.test' },
    serverEnv: { KONTAL_API_URL: 'https://api.kontal.test/api/v1' as string | undefined },
}));
vi.mock('@/lib/auth/session', () => ({ getSession }));
vi.mock('@/lib/auth/auth.utils', () => ({ canAccessKontal }));
vi.mock('@/lib/auth/sso-redirect', () => ({
    refreshIdToken,
    buildFragmentCallbackUrl: (domain: string, path: string, token: string) =>
        `${domain}${path}#token=${token}`,
}));
vi.mock('@/lib/config/env.client', () => ({ clientEnv }));
vi.mock('@/lib/config/env.server', () => ({ serverEnv }));
vi.mock('@/lib/config/siteOrigin', () => ({ getSiteOrigin: () => 'https://app.presencia.test' }));
const request = () => new NextRequest('https://app.presencia.test/api/kontal-redirect');
beforeEach(() => {
    vi.clearAllMocks();
    getSession.mockResolvedValue({ user: { email: 'ana@example.com' }, token: 'old' });
    refreshIdToken.mockResolvedValue('new-token');
    canAccessKontal.mockReturnValue(false);
    serverEnv.KONTAL_API_URL = 'https://api.kontal.test/api/v1';
});
afterEach(() => vi.unstubAllGlobals());
describe('SSO Kontal com autorização da API', () => {
    it('preserva destino fixo no login sem sessão', async () => {
        getSession.mockResolvedValue(null);
        const response = await GET(request());
        expect(response.headers.get('location')).toBe(
            'https://app.presencia.test/login?next=kontal',
        );
        expect(refreshIdToken).not.toHaveBeenCalled();
    });
    it('mantém fluxo dos papéis internos permitidos', async () => {
        canAccessKontal.mockReturnValue(true);
        const fetcher = vi.fn();
        vi.stubGlobal('fetch', fetcher);
        expect((await GET(request())).headers.get('location')).toBe(
            'https://app.kontal.test/sso-callback#token=new-token',
        );
        expect(fetcher).not.toHaveBeenCalled();
    });
    it('só libera usuário comum após confirmação da api-kontal com o token renovado', async () => {
        const fetcher = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
        vi.stubGlobal('fetch', fetcher);
        const response = await GET(request());
        expect(response.status).toBe(302);
        expect(fetcher).toHaveBeenCalledWith(
            'https://api.kontal.test/api/v1/auth/session',
            expect.objectContaining({
                method: 'POST',
                cache: 'no-store',
                headers: { Authorization: 'Bearer new-token', Accept: 'application/json' },
            }),
        );
    });
    it.each([401, 403])('nega usuário comum quando API responde %s', async status => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));
        const response = await GET(request());
        expect(response.status).toBe(403);
        expect(response.headers.get('location')).toBeNull();
    });
    it('sem API configurada não amplia acesso', async () => {
        serverEnv.KONTAL_API_URL = undefined;
        expect((await GET(request())).status).toBe(503);
    });
    it('falha fechada quando API está indisponível', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));
        const response = await GET(request());
        expect(response.status).toBe(503);
        expect(response.headers.get('location')).toBeNull();
    });
});
