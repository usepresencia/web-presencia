/**
 * API de autenticação e sessão (POST /auth/session).
 *
 * @module auth
 * @author agendaflow.com.br
 */

import type { ApiSessionResponse } from '@/lib/auth/auth.types';
import { getBaseURL } from './config';

export const authApi = {
    async postSession(idToken: string): Promise<ApiSessionResponse> {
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

    async claimSession(customToken: string): Promise<ApiSessionResponse> {
        const url = `${getBaseURL()}/auth/claim`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: customToken }),
        });
        if (!response.ok) {
            const message = await response.text();
            throw new Error(message || `API Error: ${response.statusText}`);
        }
        return response.json();
    },
};
