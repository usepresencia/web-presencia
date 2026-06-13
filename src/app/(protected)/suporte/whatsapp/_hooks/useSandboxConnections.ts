'use client';

import {
    createWhatsAppConnectionAction,
    deleteWhatsAppConnectionAction,
    getWhatsAppConnectionsAction,
    patchWhatsAppConnectionAction,
    setDefaultWhatsAppConnectionAction,
} from '@/actions/whatsapp';
import type { PatchWhatsAppConnectionBody, WhatsAppConnectionListItem } from '@/api/whatsapp';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const QUERY_KEY = ['whatsapp', 'connections', 'sandbox'] as const;

export function useSandboxConnections() {
    return useQuery({
        queryKey: QUERY_KEY,
        queryFn: () => getWhatsAppConnectionsAction(),
    });
}

export function useCreateDirectConnection() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: { waba_id: string; phone_number_id: string; displayName?: string }) =>
            createWhatsAppConnectionAction({
                code: '',
                waba_id: data.waba_id,
                phone_number_id: data.phone_number_id,
                connection_type: 'platform_exclusive',
            }),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export function useDeleteConnection() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteWhatsAppConnectionAction(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export function usePatchConnection() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: PatchWhatsAppConnectionBody }) =>
            patchWhatsAppConnectionAction(id, body),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export function useSetDefaultConnection() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => setDefaultWhatsAppConnectionAction(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export type { WhatsAppConnectionListItem };
