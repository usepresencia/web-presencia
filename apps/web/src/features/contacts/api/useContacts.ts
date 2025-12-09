'use client';

import { useQuery } from '@tanstack/react-query';
import { contactsApi } from '@eiaction/api-client';

export function useContacts() {
    return useQuery({
        queryKey: ['contacts'],
        queryFn: () => contactsApi.list(),
    });
}

export function useRecentContacts(limit: number = 5) {
    return useQuery({
        queryKey: ['contacts', 'recent', limit],
        queryFn: () => contactsApi.getRecent(limit),
    });
}
