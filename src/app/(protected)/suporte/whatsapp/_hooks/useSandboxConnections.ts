/**
 * Hooks React Query para gerenciamento de conexões WhatsApp no sandbox (Suporte).
 * Espelha o fluxo de configuracoes/whatsapp mas sem OAuth/OTP.
 *
 * @module useSandboxConnections
 * @author agendaflow.com.br
 */
import { whatsappApi, type PatchWhatsAppConnectionBody } from '@/lib/api-client';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const CONNECTIONS_QUERY_KEY = ['whatsapp', 'connections', 'sandbox'] as const;

/** Lista conexões WhatsApp existentes */
export function useSandboxConnections() {
    const { currentTenantId } = useAuth();
    return useQuery({
        queryKey: CONNECTIONS_QUERY_KEY,
        queryFn: () => whatsappApi.getConnections(currentTenantId ?? undefined),
    });
}

/** Cria uma conexão platform_exclusive direta (sem OTP) */
export function useCreateDirectConnection() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (data: { waba_id: string; phone_number_id: string; displayName?: string }) =>
            whatsappApi.createConnection(
                {
                    waba_id: data.waba_id,
                    phone_number_id: data.phone_number_id,
                    connection_type: 'platform_exclusive',
                    displayName: data.displayName || null,
                } as any, // The 'code' field is optional when connection_type is 'platform_exclusive'
                currentTenantId ?? undefined,
            ),
        onSuccess: () => qc.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
    });
}

/** Deleta uma conexão */
export function useDeleteConnection() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => whatsappApi.deleteConnection(id, currentTenantId ?? undefined),
        onSuccess: () => qc.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
    });
}

/** Atualiza campos editáveis de uma conexão (displayName, isDefault) */
export function usePatchConnection() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: PatchWhatsAppConnectionBody }) =>
            whatsappApi.patchConnection(id, body, currentTenantId ?? undefined),
        onSuccess: () => qc.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
    });
}

/** Define uma conexão como padrão */
export function useSetDefaultConnection() {
    const { currentTenantId } = useAuth();
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) =>
            whatsappApi.setDefaultConnection(id, currentTenantId ?? undefined),
        onSuccess: () => qc.invalidateQueries({ queryKey: CONNECTIONS_QUERY_KEY }),
    });
}
