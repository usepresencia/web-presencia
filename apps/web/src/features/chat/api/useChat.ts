import { conversationApi } from '@eiaction/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => conversationApi.getConversations(),
        refetchInterval: 5000, // Refresh list periodically
    });
}

export function useChat(conversationId: string | null) {
    const queryClient = useQueryClient();

    const messagesQuery = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: () =>
            conversationId ? conversationApi.getMessages(conversationId) : Promise.resolve([]),
        enabled: !!conversationId,
        refetchInterval: 3000, // Polling for real-time updates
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
        mutationFn: ({ enabled }: { enabled: boolean }) => {
            if (!conversationId) throw new Error('No conversation selected');
            return conversationApi.toggleAutoReply(conversationId, enabled);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
        },
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) => {
            if (!conversationId) throw new Error('No conversation selected');
            return conversationApi.sendMessage(conversationId, content);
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
