/**
 * Hook para listar conversas do Presencia com refetch periódico.
 *
 * @module usePresenciaConversations
 * @author agendaflow.com.br
 */

'use client';

import { getConversationsAction } from '@/actions/conversations';
import { useQuery } from '@tanstack/react-query';

export function usePresenciaConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => getConversationsAction(),
        refetchInterval: 5000,
    });
}
