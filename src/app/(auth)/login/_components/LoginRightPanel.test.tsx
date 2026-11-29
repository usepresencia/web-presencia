import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginRightPanel } from './LoginRightPanel';
const { state, query, replace } = vi.hoisted(() => ({
    state: {
        isAuthenticated: true,
        currentTenantId: 'c1',
        isLoading: false,
        isFirstLogin: false,
        user: { platformRole: null } as {
            platformRole: null;
            isPlatformUser?: boolean;
            hasKontalAccess?: boolean;
        },
        sessionInfo: { tenants: [] as Array<{ plan: string; tenantId: string }> },
    },
    query: { value: '' },
    replace: vi.fn(),
}));
vi.mock('@/lib/providers/AuthProvider', () => ({ useAuth: () => state }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace }),
    useSearchParams: () => new URLSearchParams(query.value),
}));
vi.mock('react', async original => ({
    ...(await original<typeof import('react')>()),
    useEffect: (callback: () => void) => callback(),
}));
vi.mock('./LoginForm', () => ({ LoginForm: () => null }));
vi.mock('./SetupPasswordForm', () => ({ SetupPasswordForm: () => null }));
vi.mock('./TenantSelector', () => ({ TenantSelector: () => null }));
beforeEach(() => {
    replace.mockClear();
    state.isLoading = false;
    state.isFirstLogin = false;
    state.user = { platformRole: null };
    state.sessionInfo = { tenants: [] };
    query.value = '';
    vi.stubGlobal('window', { location: { href: '' } });
});
afterEach(() => vi.unstubAllGlobals());
describe('retorno de login para convite Kontal', () => {
    it('retorna ao SSO somente com destino fixo next=kontal', () => {
        query.value = 'next=kontal';
        LoginRightPanel();
        expect(window.location.href).toBe('/api/kontal-redirect');
        expect(replace).not.toHaveBeenCalled();
    });
    it('preserva destino durante configuração da primeira senha', () => {
        state.isFirstLogin = true;
        query.value = 'next=kontal';
        LoginRightPanel();
        expect(replace).toHaveBeenCalledWith('/login?setup=1&next=kontal');
        expect(window.location.href).toBe('');
    });
    it('não aceita destinos arbitrários', () => {
        query.value = 'next=https://outro.example';
        LoginRightPanel();
        expect(replace).toHaveBeenCalledWith('/dashboard');
        expect(window.location.href).toBe('');
    });
    it('mantém o login normal', () => {
        LoginRightPanel();
        expect(replace).toHaveBeenCalledWith('/dashboard');
    });
    it('aguarda carregamento da sessão', () => {
        state.isLoading = true;
        query.value = 'next=kontal';
        LoginRightPanel();
        expect(replace).not.toHaveBeenCalled();
        expect(window.location.href).toBe('');
    });
});
describe('convidado que só tem acesso ao Kontal', () => {
    it('vai direto ao Kontal depois do login', () => {
        state.user = { platformRole: null, hasKontalAccess: true };
        state.sessionInfo = { tenants: [] };
        LoginRightPanel();
        expect(window.location.href).toBe('/api/kontal-redirect');
    });
});
describe('cliente do plano Kontal', () => {
    it('vai direto ao Kontal, sem passar pelo painel do Presencia', () => {
        state.sessionInfo = { tenants: [{ plan: 'kontal', tenantId: 'c1' }] };
        LoginRightPanel();
        expect(window.location.href).toBe('/api/kontal-redirect');
        expect(replace).not.toHaveBeenCalled();
    });

    it('na primeira entrada define a senha antes de seguir ao Kontal', () => {
        state.sessionInfo = { tenants: [{ plan: 'kontal', tenantId: 'c1' }] };
        state.isFirstLogin = true;
        LoginRightPanel();
        expect(replace).toHaveBeenCalledWith('/login?setup=1');
        expect(window.location.href).toBe('');
    });

    it('equipe da plataforma não é desviada só porque existe um tenant kontal', () => {
        state.user = { platformRole: null, isPlatformUser: true };
        state.sessionInfo = { tenants: [{ plan: 'kontal', tenantId: 'c1' }] };
        LoginRightPanel();
        expect(window.location.href).toBe('');
    });

    it('mostra o carregando enquanto redireciona', () => {
        state.sessionInfo = { tenants: [{ plan: 'kontal', tenantId: 'c1' }] };
        const view = LoginRightPanel() as { props: { className?: string } } | null;
        expect(view?.props.className).toContain('items-center');
    });
});
