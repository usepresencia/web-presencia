/**
 * Cliente API para conversas e mensagens.
 *
 * @module conversation
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

/** Item da lista GET /conversation */
export interface ConversationListItem {
    id: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    lastMessagePreview: string | null;
    lastMessageAt?: string | null;
    updatedAt: string;
}

/** Detalhe GET /conversation/:id */
export interface ConversationDetail {
    id: string;
    tenantId: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    createdAt: string;
    updatedAt: string;
}

/** Mensagem GET /conversation/:id/messages */
export interface MessageDTO {
    id: string;
    conversationId: string;
    sender: 'client' | 'presencia' | 'professional';
    channel: string;
    contentText: string;
    contentImageUrl?: string;
    contentAudioUrl?: string;
    createdAt: string;
}

/** Resposta POST /conversation/:id/message */
export interface SendMessageResponse {
    contentText: string;
}

/** Resposta POST /conversation/:id/toggle-auto-reply */
export interface ToggleAutoReplyResponse {
    autoReplyEnabled: boolean;
}

/** Body POST /conversation/start-sandbox/:tenantId */
export interface StartSandboxConversationBody {
    contact_id: string;
    template_id: string;
}

/** Resposta POST /conversation/start-sandbox/:tenantId */
export interface StartSandboxConversationResponse {
    id: string;
}

/** @deprecated Use ConversationListItem / ConversationDetail */
export type ConversationDTO = ConversationDetail & {
    clientId?: string;
    contactName?: string;
    lastMessageAt?: string;
};

export const conversationApi = {
    getConversations: async (): Promise<ConversationListItem[]> => {
        return apiClient.get<ConversationListItem[]>('/conversation');
    },

    getConversation: async (id: string): Promise<ConversationDetail> => {
        return apiClient.get<ConversationDetail>(`/conversation/${id}`);
    },

    getMessages: async (
        id: string,
        params?: { limit?: number; before?: string },
    ): Promise<MessageDTO[]> => {
        const searchParams = new URLSearchParams();
        if (params?.limit != null) searchParams.set('limit', String(params.limit));
        if (params?.before) searchParams.set('before', params.before);
        const query = searchParams.toString();
        const endpoint = query
            ? `/conversation/${id}/messages?${query}`
            : `/conversation/${id}/messages`;
        return apiClient.get<MessageDTO[]>(endpoint);
    },

    toggleAutoReply: async (id: string): Promise<ToggleAutoReplyResponse> => {
        return apiClient.post<ToggleAutoReplyResponse>(`/conversation/${id}/toggle-auto-reply`, {});
    },

    sendMessage: async (
        id: string,
        body: {
            contentText: string;
            contentImageUrl?: string;
            contentAudioUrl?: string;
            fromProfessional?: boolean;
        },
    ): Promise<SendMessageResponse> => {
        return apiClient.post<SendMessageResponse>(`/conversation/${id}/message`, body);
    },

    startSandboxConversation: async (
        tenantId: string,
        body: StartSandboxConversationBody,
    ): Promise<StartSandboxConversationResponse> => {
        return apiClient.post<StartSandboxConversationResponse>(
            `/conversation/start-sandbox/${tenantId}`,
            body,
        );
    },
};
