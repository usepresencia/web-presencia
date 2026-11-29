// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KontalAccessDialog } from './kontal-access-dialog';

const { logout, env } = vi.hoisted(() => ({
    logout: vi.fn(),
    env: { NEXT_PUBLIC_KONTAL_DOMAIN: 'https://kontal.test' as string | undefined },
}));
vi.mock('@/lib/providers/AuthProvider', () => ({ useAuth: () => ({ logout }) }));
vi.mock('@/lib/config/env.client', () => ({ clientEnv: env }));

const access = () => screen.queryByRole('link', { name: 'Acessar nova versão' });

beforeEach(() => {
    vi.clearAllMocks();
    env.NEXT_PUBLIC_KONTAL_DOMAIN = 'https://kontal.test';
});
afterEach(cleanup);

describe('aviso do novo acesso ao Kontal', () => {
    it('apresenta a marca e a mensagem', () => {
        render(<KontalAccessDialog />);
        const text = screen.getByRole('alertdialog').textContent;
        [
            'Kontal · Um novo jeito de acessar',
            'Estamos evoluindo para facilitar o seu dia a dia!',
            'Sempre trabalhamos para tornar sua experiência com a Presencia ainda melhor. Por isso, reunimos nossos acessos em um só lugar: agora você utiliza o mesmo e-mail e senha para acessar todos os nossos ambientes.',
            'Mais praticidade para você, com a mesma confiança de sempre.',
            'Seu acesso continua o mesmo.',
            'Seus dados permanecem seguros.',
            'Todos os ambientes em um só lugar.',
        ].forEach(part => expect(text).toContain(part));
        expect(screen.queryByText('Agora não')).toBeNull();
    });

    it.each([false, true])('assina o rodapé com o ano atual, centralizado (%s)', required => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2027-03-01T12:00:00Z'));
        render(<KontalAccessDialog required={required} />);
        const rights = screen.getByText('© 2027 Grupo Presencia. Todos os direitos reservados.');
        expect(rights.className).toContain('text-center');
        expect(rights.parentElement?.lastElementChild).toBe(rights);
        vi.useRealTimers();
    });

    it('separa as ações com o divisor em gradiente, sem linha de borda a borda', () => {
        render(<KontalAccessDialog />);
        const divider = screen.getByRole('separator');
        expect(divider.className).toContain('from-transparent');
        expect(divider.className).toContain('via-border');
        expect(divider.className).toContain('to-transparent');
        expect(divider.nextElementSibling?.className).not.toMatch(/\bborder-t\b|\bbg-/);
    });

    it('leva ao login do Kontal, sem token no endereço', () => {
        render(<KontalAccessDialog />);
        expect(access()?.getAttribute('href')).toBe('https://kontal.test/api/auth/login');
    });

    it('aberto por um clique, abre em nova aba e pode ser fechado', () => {
        const onClose = vi.fn();
        render(<KontalAccessDialog onClose={onClose} />);
        expect(access()?.getAttribute('target')).toBe('_blank');
        expect(access()?.getAttribute('rel')).toBe('noopener noreferrer');
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
        expect(onClose).toHaveBeenCalledOnce();
        expect(screen.queryByRole('button', { name: 'Sair' })).toBeNull();
    });

    it('obrigatório, segue na mesma aba e oferece apenas sair', () => {
        render(<KontalAccessDialog required />);
        expect(access()?.getAttribute('target')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Fechar' })).toBeNull();
        fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
        expect(screen.getByRole('alertdialog')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
        expect(logout).toHaveBeenCalledOnce();
    });

    it('sem o endereço do Kontal, avisa a indisponibilidade', () => {
        env.NEXT_PUBLIC_KONTAL_DOMAIN = undefined;
        render(<KontalAccessDialog />);
        expect(access()).toBeNull();
        expect(screen.getByRole('alertdialog').textContent).toContain(
            'Serviço temporariamente indisponível.',
        );
    });
});
