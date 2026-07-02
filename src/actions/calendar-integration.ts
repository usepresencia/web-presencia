'use server';

import {
    deleteCalendarConnection,
    getCalendarAuthUrl,
    getCalendarConnections,
    type CalendarConnectionsResponse,
} from '@/api/calendar-integration';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getCalendarAuthUrlAction(provider: 'google' | 'outlook'): Promise<string> {
    const session = await requireSession();
    return getCalendarAuthUrl(provider, buildHeaders(session));
}

export async function getCalendarConnectionsAction(): Promise<CalendarConnectionsResponse> {
    const session = await requireSession();
    return getCalendarConnections(buildHeaders(session));
}

export async function deleteCalendarConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    await deleteCalendarConnection(id, buildHeaders(session));
}
