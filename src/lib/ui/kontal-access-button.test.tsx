// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KontalAccessButton } from './kontal-access-button';

vi.mock('@/lib/providers/AuthProvider', () => ({ useAuth: () => ({ logout: vi.fn() }) }));
vi.mock('@/lib/config/env.client', () => ({
    clientEnv: { NEXT_PUBLIC_KONTAL_DOMAIN: 'https://kontal.test' },
}));

afterEach(cleanup);

describe('botão do Kontal', () => {
    it('abre o aviso sem enviar o formulário, e o aviso pode ser fechado', () => {
        const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
        render(
            <form onSubmit={submit}>
                <KontalAccessButton>Acessar Kontal</KontalAccessButton>
            </form>,
        );
        expect(screen.queryByRole('alertdialog')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Acessar Kontal' }));
        expect(screen.getByRole('alertdialog')).toBeTruthy();
        expect(submit).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
        expect(screen.queryByRole('alertdialog')).toBeNull();
    });
});
