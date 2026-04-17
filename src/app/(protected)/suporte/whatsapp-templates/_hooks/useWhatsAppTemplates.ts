/**
 * Hooks React Query para gerenciamento de templates de WhatsApp (Suporte).
 *
 * @module useWhatsAppTemplates
 * @author agendaflow.com.br
 */
import { whatsappApi } from '@/lib/api-client';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const WHATSAPP_TEMPLATES_QUERY_KEY = ['whatsapp', 'templates'] as const;

export function useWhatsAppTemplates() {
    const { currentTenantId } = useAuth();
    return useQuery({
        queryKey: WHATSAPP_TEMPLATES_QUERY_KEY,
        queryFn: () => whatsappApi.getWhatsAppTemplates(currentTenantId ?? undefined),
    });
}

export function useCreateWhatsAppTemplate() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (body: Parameters<typeof whatsappApi.createWhatsAppTemplate>[0]) =>
            whatsappApi.createWhatsAppTemplate(body, currentTenantId ?? undefined),
        onSuccess: () => qc.invalidateQueries({ queryKey: WHATSAPP_TEMPLATES_QUERY_KEY }),
    });
}

export function useDeleteWhatsAppTemplate() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) =>
            whatsappApi.deleteWhatsAppTemplate(id, currentTenantId ?? undefined),
        onSuccess: () => qc.invalidateQueries({ queryKey: WHATSAPP_TEMPLATES_QUERY_KEY }),
    });
}
