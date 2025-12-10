import { Session } from '@eiaction/types';

const STORAGE_KEY = 'neuroflow_auth_session';

export const authStorage = {
    getSession: (): Session | null => {
        if (typeof window === 'undefined') return null;
        try {
            const item = localStorage.getItem(STORAGE_KEY);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading session from storage', error);
            return null;
        }
    },

    setSession: (session: Session): void => {
        if (typeof window === 'undefined') return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        } catch (error) {
            console.error('Error saving session to storage', error);
        }
    },

    clearSession: (): void => {
        if (typeof window === 'undefined') return;
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error('Error clearing session from storage', error);
        }
    },
};
