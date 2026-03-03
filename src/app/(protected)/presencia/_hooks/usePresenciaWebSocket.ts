/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 *
 * @module usePresenciaWebSocket
 * @author agendaflow.com.br
 */

'use client';

import { getPresenciaWsUrl, parsePresenciaMessage } from '@/lib/api-client/ws-presencia';
import { authService } from '@/lib/auth/auth.service';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 * Usar dentro da página Presencia (ou layout) para manter uma única conexão ativa.
 */
export function usePresenciaWebSocket(enabled: boolean = true) {
    const queryClient = useQueryClient();
    const { session } = useAuth();
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
                    if (payload?.event === 'new_message' && payload.data) {
                        const { conversationId } = payload.data;
                        queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
                        queryClient.invalidateQueries({ queryKey: ['conversations'] });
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

    return { connected };
}
