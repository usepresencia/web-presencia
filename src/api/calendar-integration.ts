/**
 * Client HTTP das conexões de calendário multi-provider (Google e Outlook).
 * Usa os endpoints unificados /professional/me/calendar/*.
 *
 * @module api/calendar-integration
 * @author presencia.com.br
 */
import { apiDelete, apiGet } from './_client';

export interface CalendarConnectionItem {
    id: string;
    provider: 'google' | 'outlook';
    providerUserId: string | null;
    calendarId: string | null;
    watchActive: boolean;
    watchExpiration: string | null;
}

export interface CalendarConnectionsResponse {
    connections: CalendarConnectionItem[];
}

export interface CalendarAuthUrlResponse {
    url: string;
}

export async function getCalendarAuthUrl(
    provider: 'google' | 'outlook',
    headers: Record<string, string>,
): Promise<string> {
    const data = await apiGet<CalendarAuthUrlResponse>(
        `/professional/me/calendar/auth-url?provider=${provider}`,
        headers,
    );
    return data.url;
}

export async function getCalendarConnections(
    headers: Record<string, string>,
): Promise<CalendarConnectionsResponse> {
    return apiGet<CalendarConnectionsResponse>('/professional/me/calendar/connections', headers);
}

export async function deleteCalendarConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    await apiDelete(`/professional/me/calendar/connections/${id}`, headers);
}
