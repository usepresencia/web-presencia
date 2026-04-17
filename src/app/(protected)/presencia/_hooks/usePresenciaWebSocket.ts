/**
 * Conecta ao WebSocket Presencia e invalida queries ao receber eventos.
 * Eventos tratados: new_message, conversation_updated.
 *
 * @module usePresenciaWebSocket
 * @author agendaflow.com.br
 */

'use client';

import { getPresenciaWsUrl, parsePresenciaMessage } from '@/lib/api-client/ws-presencia';
import { authService } from '@/lib/auth/auth.service';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UsePresenciaWebSocketOptions {
    enabled?: boolean;
    currentConversationId?: string | null;
}

/**
 * Conecta ao WebSocket Presencia e invalida queries ao receber eventos.
 *
 * `redirectTo` é preenchido quando o backend sinaliza que a conversa atualmente
 * aberta foi substituída (ex.: identifier normalizado gerou um novo ID).
 * O consumidor deve navegar para `redirectTo` e chamar `clearRedirect()`.
 */
export function usePresenciaWebSocket({
    enabled = true,
    currentConversationId = null,
}: UsePresenciaWebSocketOptions = {}) {
    const queryClient = useQueryClient();
    const { session } = useAuth();
    const [connected, setConnected] = useState(false);
    const [redirectTo, setRedirectTo] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const currentConvRef = useRef(currentConversationId);
    currentConvRef.current = currentConversationId;

    const clearRedirect = useCallback(() => setRedirectTo(null), []);

    useEffect(() => {
        if (!enabled || !session?.currentTenantId) return;

        const connect = () => {
            authService.getAuthToken().then(token => {
                if (!token) return;
                const url = getPresenciaWsUrl(token, session.currentTenantId!);
                const ws = new WebSocket(url);
                wsRef.current = ws;

                ws.onopen = () => setConnected(true);
                ws.onclose = () => {
                    setConnected(false);
                    wsRef.current = null;
                    if (enabled && session?.currentTenantId) {
                        reconnectTimeoutRef.current = setTimeout(connect, 3000);
                    }
                };
                ws.onerror = () => {};
                ws.onmessage = event => {
                    const payload = parsePresenciaMessage(event.data);
                    if (!payload) return;

                    if (payload.event === 'new_message') {
                        const { conversationId } = payload.data;
                        queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
                        queryClient.invalidateQueries({ queryKey: ['conversations'] });
                    }

                    if (payload.event === 'conversation_updated') {
                        const { conversationId } = payload.data;
                        queryClient.invalidateQueries({ queryKey: ['conversations'] });
                        queryClient.invalidateQueries({
                            queryKey: ['conversation', conversationId],
                        });

                        const viewing = currentConvRef.current;
                        if (viewing && viewing !== conversationId) {
                            setRedirectTo(conversationId);
                        }
                    }
                };
            });
        };

        connect();
        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = null;
            }
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            setConnected(false);
        };
    }, [enabled, session?.currentTenantId, queryClient]);

    return { connected, redirectTo, clearRedirect };
}
