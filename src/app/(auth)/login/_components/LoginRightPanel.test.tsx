import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginRightPanel } from './LoginRightPanel';
const { state, query, replace } = vi.hoisted(() => ({
    state: {
        isAuthenticated: true,
        currentTenantId: 'c1',
        isLoading: false,
        isFirstLogin: false,
        user: { platformRole: null },
        sessionInfo: { tenants: [] },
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
