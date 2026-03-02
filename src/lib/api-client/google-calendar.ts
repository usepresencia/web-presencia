/**
 * Cliente API para Google Calendar (auth-url e conexão do profissional).
 * Autenticação: mesmo padrão das rotas /professional/me (token + x-tenant-id).
 *
 * @module google-calendar
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

/** Resposta GET /professional/me/google-calendar/auth-url */
export interface GoogleCalendarAuthUrlResponse {
    authUrl: string;
}

/** Conexão retornada por GET /professional/me/google-calendar/connections */
export interface GoogleCalendarConnection {
    id: string;
    calendarId: string;
    googleUserId: string;
    watchActive: boolean;
    watchExpiration: string;
    createdAt: string;
}

/** Resposta GET /professional/me/google-calendar/connections */
export interface GoogleCalendarConnectionsResponse {
    connection: GoogleCalendarConnection | null;
}

export const googleCalendarApi = {
    /**
     * GET /professional/me/google-calendar/auth-url
     * Retorna a URL de autorização OAuth do Google.
     */
    async getAuthUrl(): Promise<string> {
        const data = await apiClient.get<GoogleCalendarAuthUrlResponse>(
            '/professional/me/google-calendar/auth-url',
        );
        return data.authUrl;
    },

    /**
     * GET /professional/me/google-calendar/connections
     * Retorna a conexão Google Calendar do profissional (uma por profissional).
     * Em 404 ou connection null, tratar como sem conexão.
     */
    async getConnections(): Promise<GoogleCalendarConnectionsResponse> {
        try {
            const data = await apiClient.get<GoogleCalendarConnectionsResponse>(
                '/professional/me/google-calendar/connections',
            );
            return data ?? { connection: null };
        } catch (err) {
            const status = (err as Error & { status?: number })?.status;
            if (status === 404) {
                return { connection: null };
            }
            throw err;
        }
    },
};
