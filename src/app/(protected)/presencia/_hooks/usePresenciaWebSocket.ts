/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 *
 * @module usePresenciaWebSocket
 * @author agendaflow.com.br
 */

'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/providers/AuthProvider';
import { authService } from '@/lib/auth/auth.service';
import {
    getPresenciaWsUrl,
    parsePresenciaMessage,
} from '@/lib/api-client/ws-presencia';

/**
 * Conecta ao WebSocket Presencia e invalida mensagens/conversas ao receber new_message.
 * Usar dentro da página Presencia (ou layout) para manter uma única conexão ativa.
 */
export function usePresenciaWebSocket(enabled: boolean = true) {
    const queryClient = useQueryClient();
    const { session } = useAuth();
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const connect = useCallback(() => {
        if (!enabled || !session?.currentTenantId) return;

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
                    reconnectTimeoutRef.current = setTimeout(() => connect(), 3000);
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
    }, [enabled, session?.currentTenantId, queryClient]);

    useEffect(() => {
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
    }, [connect]);

    return { connected };
}
