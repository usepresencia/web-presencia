/**
 * API de autenticação e sessão (POST /auth/session).
 *
 * @module auth
 * @author agendaflow.com.br
 */

import type { Session } from '@/lib/auth/auth.types';
import { getBaseURL } from './config';

export const authApi = {
    async postSession(idToken: string): Promise<Session> {
        const url = `${getBaseURL()}/auth/session`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({}),
        });
        if (!response.ok) {
            const message = await response.text();
            throw new Error(message || `API Error: ${response.statusText}`);
        }
        return response.json();
    },
};
