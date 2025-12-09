import { apiClient } from './client';

export interface ConversationDTO {
    id: string;
    clientId: string;
    contactName?: string;
    autoReplyEnabled: boolean;
    status: 'active' | 'archived';
    lastMessageAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface MessageDTO {
    id: string;
    conversationId: string;
    content: string;
    sender: 'user' | 'assistant' | 'system';
    intent?: string;
    createdAt: string;
}

export const conversationApi = {
    getConversations: async (): Promise<ConversationDTO[]> => {
        return apiClient.get<ConversationDTO[]>('/conversation');
    },

    getConversation: async (id: string): Promise<ConversationDTO> => {
        return apiClient.get<ConversationDTO>(`/conversation/${id}`);
    },

    getMessages: async (id: string): Promise<MessageDTO[]> => {
        return apiClient.get<MessageDTO[]>(`/conversation/${id}/messages`);
    },

    toggleAutoReply: async (id: string, enabled: boolean): Promise<ConversationDTO> => {
        return apiClient.post<ConversationDTO>(`/conversation/${id}/toggle-auto-reply`, {
            enabled,
        });
    },

    sendMessage: async (id: string, content: string): Promise<MessageDTO> => {
        return apiClient.post<MessageDTO>(`/conversation/${id}/message`, { content });
    },
};
