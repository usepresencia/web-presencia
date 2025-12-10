export interface Conversation {
    id: string;
    clientId: string;
    contactName?: string;
    autoReplyEnabled: boolean;
    status: 'active' | 'archived';
    lastMessageAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface Message {
    id: string;
    conversationId: string;
    content: string;
    sender: 'user' | 'assistant' | 'system';
    intent?: string;
    status?: 'sent' | 'delivered' | 'read';
    createdAt: string;
}
