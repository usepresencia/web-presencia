import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export type WhatsAppConnectionType = 'coex' | 'embedded_signup' | 'platform_exclusive';

export type WhatsAppConnectionStatus =
    | 'pending_verification'
    | 'connected'
    | 'disconnected'
    | 'error';

export type WhatsAppDetectedMode = 'coexistence' | 'cloud_api' | 'unknown';

export interface WhatsAppBlocker {
    code: number;
    entity: 'PHONE_NUMBER' | 'WABA' | 'BUSINESS' | 'APP';
    message: string;
    solution: string;
    actionUrl?: string;
}

export interface WhatsAppConnectionListItem {
    id: string;
    connectionType: WhatsAppConnectionType;
    detectedMode: WhatsAppDetectedMode;
    phoneNumberMasked: string;
    displayName?: string | null;
    isDefault: boolean;
    status: WhatsAppConnectionStatus;
    canReceive: boolean;
    canSendBusinessInitiated: boolean;
    blockers: WhatsAppBlocker[];
    lastHealthCheckAt?: string | null;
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

export async function refreshWhatsAppConnection(
    id: string,
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem> {
    return apiPost<WhatsAppConnectionListItem>(`/whatsapp/connections/${id}/refresh`, {}, headers);
}

export interface WhatsAppTemplate {
    id: string;
    name: string;
    language: string;
    category: string;
    bodyText?: string | null;
}

export interface CreateWhatsAppTemplateBody {
    name: string;
    language: string;
    category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
    bodyText?: string;
    waba_id: string;
}

export async function getWhatsAppTemplates(
    headers: Record<string, string>,
): Promise<WhatsAppTemplate[]> {
    return apiGet<WhatsAppTemplate[]>('/whatsapp/templates', headers);
}

export async function createWhatsAppTemplate(
    body: CreateWhatsAppTemplateBody,
    headers: Record<string, string>,
): Promise<WhatsAppTemplate> {
    return apiPost<WhatsAppTemplate>('/whatsapp/templates', body, headers);
}

export async function deleteWhatsAppTemplate(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiDelete(`/whatsapp/templates/${id}`, headers);
}
