'use server';

import {
    getGoogleCalendarAuthUrl,
    getGoogleCalendarConnections,
    type GoogleCalendarConnectionsResponse,
} from '@/api/google-calendar';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getCalendarAuthUrlAction(): Promise<string> {
    const session = await requireSession();
    return getGoogleCalendarAuthUrl(buildHeaders(session));
}

export async function getCalendarConnectionsAction(): Promise<GoogleCalendarConnectionsResponse> {
    const session = await requireSession();
    return getGoogleCalendarConnections(buildHeaders(session));
}
