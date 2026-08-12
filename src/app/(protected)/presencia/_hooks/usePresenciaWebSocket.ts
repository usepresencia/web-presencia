'use client';

import { getWsTokenAction } from '@/actions/auth';
import { getPresenciaWsUrl, parsePresenciaMessage } from '@/lib/presencia/ws-presencia';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

export function usePresenciaWebSocket(enabled: boolean = true) {
    const queryClient = useQueryClient();
    const { sessionInfo } = useAuth();
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const tokenRef = useRef<string | null>(null);

    useEffect(() => {
        if (!enabled || !sessionInfo?.currentTenantId) return;

        let cancelled = false;

        const tryReconnectWithFreshToken = (): void => {
            getWsTokenAction()
                .then(freshToken => {
                    if (cancelled) return;
                    if (!freshToken) {
                        if (!enabled || !sessionInfo?.currentTenantId) return;
                        reconnectTimeoutRef.current = setTimeout(tryReconnectWithFreshToken, 3000);
                        return;
                    }
                    tokenRef.current = freshToken;
                    connect(freshToken);
                })
                .catch(() => {
                    // Falha ao renovar token — agenda outra tentativa
                    if (cancelled || !enabled || !sessionInfo?.currentTenantId) return;
                    reconnectTimeoutRef.current = setTimeout(tryReconnectWithFreshToken, 3000);
                });
        };

        const connect = (token: string) => {
            if (cancelled) return;
            const url = getPresenciaWsUrl(token, sessionInfo.currentTenantId!);
            const ws = new WebSocket(url);
            wsRef.current = ws;

            ws.onopen = () => {
                if (!cancelled) setConnected(true);
            };
            ws.onclose = () => {
                if (cancelled) return;
                setConnected(false);
                wsRef.current = null;
                if (enabled && sessionInfo?.currentTenantId) {
                    reconnectTimeoutRef.current = setTimeout(tryReconnectWithFreshToken, 3000);
                }
            };
            ws.onerror = () => {};
            ws.onmessage = event => {
                const payload = parsePresenciaMessage(event.data as string);
                if (!payload?.data) return;
                if (payload.event === 'new_message') {
                    const { conversationId } = payload.data;
                    queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
                    queryClient.invalidateQueries({ queryKey: ['conversations'] });
                } else if (payload.event === 'presencia_status') {
                    const { conversationId } = payload.data;
                    queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
                    queryClient.invalidateQueries({ queryKey: ['conversations'] });
                }
            };
        };

        getWsTokenAction()
            .then(token => {
                if (cancelled || !token) return;
                tokenRef.current = token;
                connect(token);
            })
            .catch(() => {
                // Sem token, a conexão simplesmente não é estabelecida — o resto do app
                // (React Query com polling) continua funcionando sem tempo real.
            });

        return () => {
            cancelled = true;
            tokenRef.current = null;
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
