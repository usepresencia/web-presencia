import { apiDelete, apiGet, apiPost } from './_client';

export interface ConversationListItem {
    id: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    presenciaEnabled: boolean;
    lastMessagePreview: string | null;
    lastMessageAt?: string | null;
    updatedAt: string;
}

export interface ConversationDetail {
    id: string;
    tenantId: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    presenciaEnabled: boolean;
    createdAt: string;
    updatedAt: string;
    /** Fim da janela de 24h do WhatsApp. `null` = sem restrição (canal ou conexão não sujeitos à janela). */
    windowExpiresAt?: string | null;
    /** EscalationLog não resolvida desta conversa, ou `null` se não houver nenhuma pendente. */
    activeEscalationId: string | null;
    /** Se o profissional já mandou ≥1 mensagem manual durante a escalação ativa. */
    escalationReplied: boolean;
}

export interface MessageDTO {
    id: string;
    conversationId: string;
    sender: 'client' | 'presencia' | 'professional';
    channel: string;
    contentText: string;
    contentImageUrl?: string;
    contentAudioUrl?: string;
    createdAt: string;
    replyTo?: {
        messageId: string;
        senderLabel: string;
        preview: string;
    };
}

export interface SendMessageBody {
    contentText: string;
    contentImageUrl?: string;
    contentAudioUrl?: string;
    fromProfessional?: boolean;
    /** Nome do template aprovado, exigido quando a janela de 24h está fechada. */
    templateName?: string;
    /** Idioma do template (ex.: `pt_BR`), enviado junto de `templateName`. */
    templateLanguage?: string;
    /** Id interno da mensagem sendo citada, se houver. */
    replyToMessageId?: string;
}

export interface SendMessageResponse {
    contentText: string;
}

export interface ToggleAutoReplyResponse {
    autoReplyEnabled: boolean;
}

export interface GetMessagesParams {
    limit?: number;
    before?: string;
}

export async function getConversations(
    headers: Record<string, string>,
): Promise<ConversationListItem[]> {
    return apiGet<ConversationListItem[]>('/conversation', headers);
}

export async function getConversation(
    id: string,
    headers: Record<string, string>,
): Promise<ConversationDetail> {
    return apiGet<ConversationDetail>(`/conversation/${id}`, headers);
}

export async function getMessages(
    id: string,
    params: GetMessagesParams | undefined,
    headers: Record<string, string>,
): Promise<MessageDTO[]> {
    const searchParams = new URLSearchParams();
    if (params?.limit != null) searchParams.set('limit', String(params.limit));
    if (params?.before) searchParams.set('before', params.before);
    const query = searchParams.toString();
    const path = query ? `/conversation/${id}/messages?${query}` : `/conversation/${id}/messages`;
    return apiGet<MessageDTO[]>(path, headers);
}

export async function toggleAutoReply(
    id: string,
    headers: Record<string, string>,
): Promise<ToggleAutoReplyResponse> {
    return apiPost<ToggleAutoReplyResponse>(`/conversation/${id}/toggle-auto-reply`, {}, headers);
}

export async function deleteConversation(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiDelete(`/conversation/${id}`, headers);
}

export async function sendMessage(
    id: string,
    body: SendMessageBody,
    headers: Record<string, string>,
): Promise<SendMessageResponse> {
    return apiPost<SendMessageResponse>(`/conversation/${id}/message`, body, headers);
}

export async function startConversationByContact(
    contactId: string,
    headers: Record<string, string>,
): Promise<{ conversationId: string }> {
    return apiPost<{ conversationId: string }>(
        `/conversation/by-contact/${contactId}`,
        {},
        headers,
    );
}
