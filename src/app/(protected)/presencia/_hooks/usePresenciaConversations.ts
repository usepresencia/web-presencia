/**
 * Hook para listar conversas do Presencia com refetch periódico.
 * Deduplica conversas cujo clientIdentifier normalizado é o mesmo número
 * (ex.: +554588383189 e +5545988383189), mantendo a mais recente.
 *
 * @module usePresenciaConversations
 * @author agendaflow.com.br
 */

'use client';

import { conversationApi } from '@/lib/api-client';
import type { ConversationListItem } from '@/lib/api-client/conversation';
import { normalizePhoneNumber } from '@/lib/phone/normalize';
import { useQuery } from '@tanstack/react-query';

function deduplicateByPhone(list: ConversationListItem[]): ConversationListItem[] {
    const map = new Map<string, ConversationListItem>();
    for (const conv of list) {
        const key = normalizePhoneNumber(conv.clientIdentifier);
        const existing = map.get(key);
        if (!existing) {
            map.set(key, conv);
            continue;
        }
        const existingDate = existing.lastMessageAt ?? existing.updatedAt;
        const currentDate = conv.lastMessageAt ?? conv.updatedAt;
        if (currentDate > existingDate) {
            map.set(key, conv);
        }
    }
    return Array.from(map.values());
}

export function usePresenciaConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => conversationApi.getConversations(),
        select: deduplicateByPhone,
        refetchInterval: 5000,
    });
}
