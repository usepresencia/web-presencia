'use client';

import {
    createWhatsAppTemplateAction,
    deleteWhatsAppTemplateAction,
    getWhatsAppTemplatesAction,
} from '@/actions/whatsapp';
import type { CreateWhatsAppTemplateBody, WhatsAppTemplate } from '@/api/whatsapp';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const QUERY_KEY = ['whatsapp', 'templates'] as const;

export function useWhatsAppTemplates() {
    return useQuery({
        queryKey: QUERY_KEY,
        queryFn: () => getWhatsAppTemplatesAction(),
    });
}

export function useCreateWhatsAppTemplate() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: CreateWhatsAppTemplateBody) => createWhatsAppTemplateAction(body),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export function useDeleteWhatsAppTemplate() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteWhatsAppTemplateAction(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
    });
}

export type { WhatsAppTemplate };
