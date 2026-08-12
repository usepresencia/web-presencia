import { clientEnv } from '@/lib/config/env.client';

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

export interface PresenciaStatusEvent {
    event: 'presencia_status';
    data: {
        conversationId: string;
        isEnabled: boolean;
    };
}

export type PresenciaWsEvent = PresenciaNewMessageEvent | PresenciaStatusEvent;

function getPresenciaWsBaseUrl(): string {
    const apiUrl = clientEnv.NEXT_PUBLIC_API_DOMAIN ?? 'http://localhost:3333/api/v1';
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
        const parsed: unknown = JSON.parse(data);
        if (
            typeof parsed !== 'object' ||
            parsed === null ||
            !('event' in parsed) ||
            !('data' in parsed)
        ) {
            return null;
        }
        const event = (parsed as { event: unknown }).event;
        if (event === 'new_message' || event === 'presencia_status') {
            return parsed as PresenciaWsEvent;
        }
        return null;
    } catch {
        return null;
    }
}
