import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export type WhatsAppConnectionType = 'coex' | 'embedded_signup';

export type WhatsAppConnectionStatus =
    | 'pending_verification'
    | 'connected'
    | 'disconnected'
    | 'error';

export interface WhatsAppConnectionListItem {
    id: string;
    connectionType: WhatsAppConnectionType;
    phoneNumberMasked: string;
    displayName?: string | null;
    isDefault: boolean;
    status: WhatsAppConnectionStatus;
}

export interface WhatsAppConnectionsResponse {
    connections: WhatsAppConnectionListItem[];
}

export interface PostWhatsAppConnectionBody {
    code: string;
    waba_id: string;
    phone_number_id: string;
    connection_type?: WhatsAppConnectionType;
}

export interface PatchWhatsAppConnectionBody {
    displayName?: string | null;
    isDefault?: boolean;
}

export async function getWhatsAppConnections(
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem[]> {
    const res = await apiGet<WhatsAppConnectionsResponse | WhatsAppConnectionListItem[]>(
        '/whatsapp/connections',
        headers,
    );
    if (Array.isArray(res)) return res;
    return (res as WhatsAppConnectionsResponse)?.connections ?? [];
}

export async function createWhatsAppConnection(
    body: PostWhatsAppConnectionBody,
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem> {
    return apiPost<WhatsAppConnectionListItem>('/whatsapp/connections', body, headers);
}

export async function patchWhatsAppConnection(
    id: string,
    body: PatchWhatsAppConnectionBody,
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem> {
    return apiPatch<WhatsAppConnectionListItem>(`/whatsapp/connections/${id}`, body, headers);
}

export async function deleteWhatsAppConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiDelete(`/whatsapp/connections/${id}`, headers);
}

export async function setDefaultWhatsAppConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiPatch<void>(`/whatsapp/connections/${id}`, { isDefault: true }, headers);
}
