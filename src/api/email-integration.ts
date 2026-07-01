import { apiDelete, apiGet } from './_client';

export interface EmailIntegrationConnection {
    id: string;
    provider: 'gmail' | 'outlook';
}

export function getEmailIntegrationAuthUrl(
    provider: 'gmail' | 'outlook',
    headers: Record<string, string>,
): Promise<{ url: string }> {
    return apiGet<{ url: string }>(
        `/professional/me/email-integration/auth-url?provider=${provider}`,
        headers,
    );
}

export function getEmailIntegrationConnections(
    headers: Record<string, string>,
): Promise<EmailIntegrationConnection[]> {
    return apiGet<EmailIntegrationConnection[]>(
        '/professional/me/email-integration/connections',
        headers,
    );
}

export function deleteEmailIntegrationConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiDelete(`/professional/me/email-integration/connections/${id}`, headers);
}
