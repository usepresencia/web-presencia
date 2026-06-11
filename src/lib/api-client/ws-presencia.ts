/**
 * WebSocket Presencia – tempo real (evento new_message).
 * URL: ws://{host}:{port}/ws/presencia?token=...&tenantId=...
 * Não usa prefixo /api/v1.
 *
 * @module ws-presencia
 * @author agendaflow.com.br
 */
import { getApiBaseUrl } from '@/lib/config/env.client';

export interface PresenciaNewMessageEvent {
    event: 'new_message';
    data: {
        conversationId: string;
        messageId: string;
        sender: string;
        channel: string;
        contentText: string;
        createdAt: string;
    };
}

function getPresenciaWsBaseUrl(): string {
    const apiUrl = getApiBaseUrl();
    try {
        const u = new URL(apiUrl);
        const protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${protocol}//${u.host}`;
    } catch {
        return 'ws://localhost:3333';
    }
}

export function getPresenciaWsUrl(token: string, tenantId: string): string {
    const base = getPresenciaWsBaseUrl();
    const params = new URLSearchParams({ token, tenantId });
    return `${base}/ws/presencia?${params.toString()}`;
}

export function parsePresenciaMessage(data: string): PresenciaNewMessageEvent | null {
    try {
        const parsed = JSON.parse(data) as { event?: string; data?: unknown };
        if (parsed.event === 'new_message' && parsed.data) {
            return parsed as PresenciaNewMessageEvent;
        }
    } catch {}
    return null;
}
