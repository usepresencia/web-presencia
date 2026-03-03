/**
 * Hook para listar conversas do Presencia com refetch periódico.
 *
 * @module usePresenciaConversations
 * @author agendaflow.com.br
 */

'use client';

import { conversationApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export function usePresenciaConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => conversationApi.getConversations(),
        refetchInterval: 5000,
    });
}
