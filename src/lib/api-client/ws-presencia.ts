/**
 * WebSocket Presencia – tempo real (new_message, conversation_updated, presencia_status).
 * URL: ws://{host}:{port}/ws/presencia?token=...&tenantId=...
 * Não usa prefixo /api/v1.
 *
 * @module ws-presencia
 * @author agendaflow.com.br
 */
import { getApiBaseUrl } from '@/lib/env';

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

export interface PresenciaConversationUpdatedEvent {
    event: 'conversation_updated';
    data: {
        conversationId: string;
        clientIdentifier: string;
        contactId: string | null;
    };
}

export type PresenciaWsEvent = PresenciaNewMessageEvent | PresenciaConversationUpdatedEvent;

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

export function parsePresenciaMessage(data: string): PresenciaWsEvent | null {
    try {
        const parsed = JSON.parse(data) as { event?: string; data?: unknown };
        if (
            (parsed.event === 'new_message' || parsed.event === 'conversation_updated') &&
            parsed.data
        ) {
            return parsed as PresenciaWsEvent;
        }
    } catch {}
    return null;
}
