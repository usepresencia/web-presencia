/**
 * Armazenamento da sessão de autenticação em localStorage.
 *
 * @module auth.storage
 * @author agendaflow.com.br
 */
import type { Session } from './auth.types';

const STORAGE_KEY = 'agendaflow_auth_session';

export const authStorage = {
    getSession: (): Session | null => {
        if (typeof window === 'undefined') return null;
        try {
            const item = localStorage.getItem(STORAGE_KEY);
            return item ? JSON.parse(item) : null;
        } catch {
            return null;
        }
    },

    setSession: (session: Session): void => {
        if (typeof window === 'undefined') return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
            document.cookie = 'agendaflow_session=1; path=/; max-age=604800; SameSite=Lax';
        } catch {
            // Falha ao persistir sessão no storage
        }
    },

    clearSession: (): void => {
        if (typeof window === 'undefined') return;
        try {
            localStorage.removeItem(STORAGE_KEY);
            document.cookie = 'agendaflow_session=; path=/; max-age=0';
        } catch {
            // Falha ao limpar storage
        }
    },
};
