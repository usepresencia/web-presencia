'use client';

import { getInternalConversationAction } from '@/actions/conversations';
import { useQuery } from '@tanstack/react-query';

export function useInternalConversation() {
    return useQuery({
        queryKey: ['internal-conversation'],
        queryFn: () => getInternalConversationAction(),
        staleTime: Infinity, // Conversation ID is stable for this professional
    });
}
