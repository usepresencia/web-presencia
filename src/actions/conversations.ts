'use server';

import {
    getConversation,
    getConversations,
    getInternalConversation,
    getMessages,
    sendMessage,
    startConversationByContact,
    toggleAutoReply,
    type ConversationDetail,
    type ConversationListItem,
    type GetMessagesParams,
    type MessageDTO,
    type SendMessageBody,
    type SendMessageResponse,
    type ToggleAutoReplyResponse,
} from '@/api/conversations';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getConversationsAction(): Promise<ConversationListItem[]> {
    const session = await requireSession();
    return getConversations(buildHeaders(session));
}

export async function getConversationAction(id: string): Promise<ConversationDetail> {
    const session = await requireSession();
    return getConversation(id, buildHeaders(session));
}

export async function getMessagesAction(
    id: string,
    params?: GetMessagesParams,
): Promise<MessageDTO[]> {
    const session = await requireSession();
    return getMessages(id, params, buildHeaders(session));
}

export async function toggleAutoReplyAction(id: string): Promise<ToggleAutoReplyResponse> {
    const session = await requireSession();
    return toggleAutoReply(id, buildHeaders(session));
}

export async function sendMessageAction(
    id: string,
    body: SendMessageBody,
): Promise<SendMessageResponse> {
    const session = await requireSession();
    return sendMessage(id, body, buildHeaders(session));
}

export async function startConversationByContactAction(
    contactId: string,
): Promise<{ conversationId: string }> {
    const session = await requireSession();
    return startConversationByContact(contactId, buildHeaders(session));
}

export async function getInternalConversationAction(): Promise<{
    conversationId: string;
    profileName: string;
}> {
    const session = await requireSession();
    return getInternalConversation(buildHeaders(session));
}
