/**
 * Cliente API para conexões WhatsApp (múltiplas por tenant).
 *
 * @module whatsapp
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export type WhatsAppConnectionType = 'coex' | 'embedded_signup';

export type WhatsAppConnectionStatus =
    | 'pending_verification'
    | 'connected'
    | 'disconnected'
    | 'error';

/** Item da lista GET /whatsapp/connections */
export interface WhatsAppConnectionListItem {
    id: string;
    connectionType: WhatsAppConnectionType;
    phoneNumberMasked: string;
    displayName?: string | null;
    isDefault: boolean;
    status: WhatsAppConnectionStatus;
}

/** Resposta GET /whatsapp/connections */
export interface WhatsAppConnectionsResponse {
    connections: WhatsAppConnectionListItem[];
}

/** Body POST /whatsapp/connections (callback Embedded Signup) */
export interface PostWhatsAppConnectionBody {
    code: string;
    waba_id: string;
    phone_number_id: string;
    connection_type?: WhatsAppConnectionType;
}

/** Body PATCH /whatsapp/connections/:id */
export interface PatchWhatsAppConnectionBody {
    displayName?: string | null;
    isDefault?: boolean;
}

export const whatsappApi = {
    getConnections: async (): Promise<WhatsAppConnectionListItem[]> => {
        const res = await apiClient.get<WhatsAppConnectionsResponse | WhatsAppConnectionListItem[]>(
            '/whatsapp/connections',
        );
        if (Array.isArray(res)) return res;
        return (res as WhatsAppConnectionsResponse)?.connections ?? [];
    },

    createConnection: async (
        body: PostWhatsAppConnectionBody,
    ): Promise<WhatsAppConnectionListItem> => {
        const res = await apiClient.post<WhatsAppConnectionListItem>(
            '/whatsapp/connections',
            body,
        );
        return res as WhatsAppConnectionListItem;
    },

    patchConnection: async (
        id: string,
        body: PatchWhatsAppConnectionBody,
    ): Promise<WhatsAppConnectionListItem> => {
        return apiClient.patch<WhatsAppConnectionListItem>(
            `/whatsapp/connections/${id}`,
            body,
        );
    },

    deleteConnection: async (id: string): Promise<void> => {
        await apiClient.delete<void>(`/whatsapp/connections/${id}`);
    },

    setDefaultConnection: async (id: string): Promise<void> => {
        await apiClient.patch<void>(`/whatsapp/connections/${id}`, {
            isDefault: true,
        });
    },
};
