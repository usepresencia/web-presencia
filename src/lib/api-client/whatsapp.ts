/**
 * Cliente API para conexões WhatsApp (múltiplas por tenant).
 *
 * @module whatsapp
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export type WhatsAppConnectionType = 'coex' | 'embedded_signup' | 'platform_exclusive';

export type WhatsAppConnectionStatus =
    | 'pending_verification'
    | 'connected'
    | 'disconnected'
    | 'error';

export type WhatsAppTemplateCategory = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';

/** Item da lista GET /whatsapp/connections */
export interface WhatsAppConnectionListItem {
    id: string;
    connectionType: WhatsAppConnectionType;
    phoneNumberMasked: string;
    displayName?: string | null;
    isDefault: boolean;
    status: WhatsAppConnectionStatus;
    wabaId?: string;
}

/** Template de WhatsApp */
export interface WhatsAppTemplate {
    id: string;
    name: string;
    language: string;
    wabaId: string;
    category: WhatsAppTemplateCategory;
    bodyText?: string | null;
    createdAt: string;
}

/** Body POST /whatsapp/templates */
export interface CreateWhatsAppTemplateBody {
    name: string;
    language: string;
    waba_id: string;
    category: WhatsAppTemplateCategory;
    bodyText?: string;
}

/** Resposta GET /whatsapp/connections */
export interface WhatsAppConnectionsResponse {
    connections: WhatsAppConnectionListItem[];
}

/** Body POST /whatsapp/connections (callback Embedded Signup / CoEx / platform_exclusive) */
export interface PostWhatsAppConnectionBody {
    code: string;
    waba_id: string;
    phone_number_id: string;
    connection_type?: WhatsAppConnectionType;
    displayName?: string | null;
}

/** Body POST /whatsapp/connections/platform/request-code */
export interface RequestPlatformCodeBody {
    phoneNumber: string;
    method: 'SMS' | 'VOICE';
}

/** Body POST /whatsapp/connections/platform/verify */
export interface VerifyPlatformCodeBody {
    phoneNumber: string;
    code: string;
}

/** Body PATCH /whatsapp/connections/:id */
export interface PatchWhatsAppConnectionBody {
    displayName?: string | null;
    isDefault?: boolean;
}

/** Builds the header override object for an explicit tenant context, or undefined when absent. */
function tenantHeader(tenantId?: string): Record<string, string> | undefined {
    return tenantId ? { 'x-tenant-id': tenantId } : undefined;
}

export const whatsappApi = {
    getConnections: async (tenantId?: string): Promise<WhatsAppConnectionListItem[]> => {
        const res = await apiClient.request<
            WhatsAppConnectionsResponse | WhatsAppConnectionListItem[]
        >('/whatsapp/connections', { method: 'GET', headers: tenantHeader(tenantId) });
        if (Array.isArray(res)) return res;
        return (res as WhatsAppConnectionsResponse)?.connections ?? [];
    },

    createConnection: async (
        body: PostWhatsAppConnectionBody,
        tenantId?: string,
    ): Promise<WhatsAppConnectionListItem> => {
        const res = await apiClient.request<WhatsAppConnectionListItem>('/whatsapp/connections', {
            method: 'POST',
            body: JSON.stringify(body),
            headers: tenantHeader(tenantId),
        });
        return res as WhatsAppConnectionListItem;
    },

    /** Solicita código OTP para fluxo de plataforma exclusiva */
    requestCode: async (body: RequestPlatformCodeBody): Promise<{ success: boolean }> => {
        return apiClient.post<{ success: boolean }>(
            '/whatsapp/connections/platform/request-code',
            body,
        );
    },

    /** Verifica código OTP e cria conexão no fluxo de plataforma exclusiva */
    verifyCode: async (body: VerifyPlatformCodeBody): Promise<WhatsAppConnectionListItem> => {
        return apiClient.post<WhatsAppConnectionListItem>(
            '/whatsapp/connections/platform/verify',
            body,
        );
    },

    patchConnection: async (
        id: string,
        body: PatchWhatsAppConnectionBody,
        tenantId?: string,
    ): Promise<WhatsAppConnectionListItem> => {
        return apiClient.request<WhatsAppConnectionListItem>(`/whatsapp/connections/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(body),
            headers: tenantHeader(tenantId),
        });
    },

    deleteConnection: async (id: string, tenantId?: string): Promise<void> => {
        await apiClient.request<void>(`/whatsapp/connections/${id}`, {
            method: 'DELETE',
            headers: tenantHeader(tenantId),
        });
    },

    setDefaultConnection: async (id: string, tenantId?: string): Promise<void> => {
        await apiClient.request<void>(`/whatsapp/connections/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isDefault: true }),
            headers: tenantHeader(tenantId),
        });
    },

    getWhatsAppTemplates: async (tenantId?: string): Promise<WhatsAppTemplate[]> => {
        return apiClient.request<WhatsAppTemplate[]>('/whatsapp/templates', {
            method: 'GET',
            headers: tenantHeader(tenantId),
        });
    },

    createWhatsAppTemplate: async (
        body: CreateWhatsAppTemplateBody,
        tenantId?: string,
    ): Promise<WhatsAppTemplate> => {
        return apiClient.request<WhatsAppTemplate>('/whatsapp/templates', {
            method: 'POST',
            body: JSON.stringify(body),
            headers: tenantHeader(tenantId),
        });
    },

    deleteWhatsAppTemplate: async (id: string, tenantId?: string): Promise<void> => {
        await apiClient.request<void>(`/whatsapp/templates/${id}`, {
            method: 'DELETE',
            headers: tenantHeader(tenantId),
        });
    },
};
