/**
 * Hooks para mensagens e conversas do Presencia (envio, toggle auto-reply).
 *
 * @module useChat
 * @author presencia.com.br
 */

import {
    deleteConversationAction,
    getConversationAction,
    getConversationsAction,
    getMessagesAction,
    sendMessageAction,
    toggleAutoReplyAction,
} from '@/actions/conversations';
import { handleError } from '@/lib/errors/handler';
import { WhatsApp as WhatsAppMessages } from '@/lib/errors/messages';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => getConversationsAction(),
        refetchInterval: 5000,
    });
}

export function useChat(conversationId: string | null) {
    const queryClient = useQueryClient();

    const messagesQuery = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: () =>
            conversationId ? getMessagesAction(conversationId, { limit: 50 }) : Promise.resolve([]),
        enabled: !!conversationId,
        refetchInterval: 3000,
    });

    const conversationQuery = useQuery({
        queryKey: ['conversation', conversationId],
        queryFn: () =>
            conversationId ? getConversationAction(conversationId) : Promise.resolve(null),
        enabled: !!conversationId,
    });

    const toggleAutoReply = useMutation({
        mutationFn: () => {
            if (!conversationId) throw new Error('No conversation selected');
            return toggleAutoReplyAction(conversationId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    const deleteConversation = useMutation({
        mutationFn: () => {
            if (!conversationId) throw new Error('No conversation selected');
            return deleteConversationAction(conversationId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    const sendMessage = useMutation({
        mutationFn: (payload: {
            content: string;
            templateName?: string;
            templateLanguage?: string;
            replyToMessageId?: string;
        }) => {
            if (!conversationId) throw new Error('No conversation selected');
            return sendMessageAction(conversationId, {
                contentText: payload.content,
                fromProfessional: true,
                templateName: payload.templateName,
                templateLanguage: payload.templateLanguage,
                replyToMessageId: payload.replyToMessageId,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
            queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
        },
        onError: (err, variables) => {
            handleError(err, {
                toast: true,
                message: variables.templateName
                    ? WhatsAppMessages.sendTemplateError
                    : WhatsAppMessages.sendMessageError,
            });
        },
    });

    return {
        messages: messagesQuery.data || [],
        isLoadingMessages: messagesQuery.isLoading,
        conversation: conversationQuery.data,
        isLoadingConversation: conversationQuery.isLoading,
        isErrorConversation: conversationQuery.isError,
        conversationError: conversationQuery.error,
        refetchConversation: conversationQuery.refetch,
        toggleAutoReply,
        deleteConversation,
        sendMessage,
    };
}
