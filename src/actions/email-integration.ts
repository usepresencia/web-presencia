'use server';

import type { EmailIntegrationConnection } from '@/api/email-integration';
import {
    deleteEmailIntegrationConnection,
    getEmailIntegrationAuthUrl,
    getEmailIntegrationConnections,
} from '@/api/email-integration';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getEmailIntegrationAuthUrlAction(
    provider: 'gmail' | 'outlook',
): Promise<{ url: string }> {
    const session = await requireSession();
    return getEmailIntegrationAuthUrl(provider, buildHeaders(session));
}

export async function getEmailIntegrationConnectionsAction(): Promise<
    EmailIntegrationConnection[]
> {
    const session = await requireSession();
    return getEmailIntegrationConnections(buildHeaders(session));
}

export async function deleteEmailIntegrationConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteEmailIntegrationConnection(id, buildHeaders(session));
}
