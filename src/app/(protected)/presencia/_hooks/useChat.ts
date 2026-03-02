/**
 * Hooks para mensagens e conversas do Presencia (envio, toggle auto-reply).
 *
 * @module useChat
 * @author agendaflow.com.br
 */

import { conversationApi } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => conversationApi.getConversations(),
        refetchInterval: 5000,
    });
}

export function useChat(conversationId: string | null) {
    const queryClient = useQueryClient();

    const messagesQuery = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: () =>
            conversationId
                ? conversationApi.getMessages(conversationId, { limit: 50 })
                : Promise.resolve([]),
        enabled: !!conversationId,
        refetchInterval: 3000,
    });

    const conversationQuery = useQuery({
        queryKey: ['conversation', conversationId],
        queryFn: () =>
            conversationId
                ? conversationApi.getConversation(conversationId)
                : Promise.resolve(null),
        enabled: !!conversationId,
    });

    const toggleAutoReply = useMutation({
        mutationFn: () => {
            if (!conversationId) throw new Error('No conversation selected');
            return conversationApi.toggleAutoReply(conversationId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) => {
            if (!conversationId) throw new Error('No conversation selected');
            return conversationApi.sendMessage(conversationId, {
                contentText: content,
                fromProfessional: true,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    return {
        messages: messagesQuery.data || [],
        isLoadingMessages: messagesQuery.isLoading,
        conversation: conversationQuery.data,
        isLoadingConversation: conversationQuery.isLoading,
        toggleAutoReply,
        sendMessage,
    };
}
