import { ApiError, apiGet } from './_client';

export interface GoogleCalendarAuthUrlResponse {
    url: string;
}

export interface GoogleCalendarConnection {
    id: string;
    calendarId: string;
    googleUserId: string;
    watchActive: boolean;
    watchExpiration: string;
    createdAt: string;
}

export interface GoogleCalendarConnectionsResponse {
    connection: GoogleCalendarConnection | null;
}

export async function getGoogleCalendarAuthUrl(headers: Record<string, string>): Promise<string> {
    const data = await apiGet<GoogleCalendarAuthUrlResponse>(
        '/professional/me/google-calendar/auth-url',
        headers,
    );
    return data.url;
}

export async function getGoogleCalendarConnections(
    headers: Record<string, string>,
): Promise<GoogleCalendarConnectionsResponse> {
    try {
        const data = await apiGet<GoogleCalendarConnectionsResponse>(
            '/professional/me/google-calendar/connections',
            headers,
        );
        return data ?? { connection: null };
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
            return { connection: null };
        }
        throw err;
    }
}
