/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 *
 * @module usePresenciaWebSocket
 * @author agendaflow.com.br
 */

'use client';

import { getPresenciaWsUrl, parsePresenciaMessage } from '@/lib/api-client/ws-presencia';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 * Usar dentro da página Presencia (ou layout) para manter uma única conexão ativa.
 *
 * TODO(Phase 2): Re-enable WebSocket token delivery once auth is migrated to server actions.
 * The Firebase idToken is now server-side only (httpOnly cookie) and cannot be retrieved
 * client-side via authService. Until Phase 2 provides a server action to obtain the token,
 * the WebSocket connection is skipped (connected stays false).
 */
export function usePresenciaWebSocket(enabled: boolean = true) {
    const queryClient = useQueryClient();
    const { sessionInfo } = useAuth();
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!enabled || !sessionInfo?.currentTenantId) return;

        // Phase 1: token not yet available client-side — skip WebSocket connection.
        // Remove this early return in Phase 2 when token delivery is migrated.
        const token: string | null = null;
        if (!token) return;

        const connect = () => {
            const url = getPresenciaWsUrl(token, sessionInfo.currentTenantId!);
            const ws = new WebSocket(url);
            wsRef.current = ws;

            ws.onopen = () => setConnected(true);
            ws.onclose = () => {
                setConnected(false);
                wsRef.current = null;
                if (enabled && sessionInfo?.currentTenantId) {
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
    }, [enabled, sessionInfo?.currentTenantId, queryClient]);

    return { connected };
}
