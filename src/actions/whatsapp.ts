'use server';

import {
    createWhatsAppConnection,
    deleteWhatsAppConnection,
    getWhatsAppConnections,
    patchWhatsAppConnection,
    setDefaultWhatsAppConnection,
    type PatchWhatsAppConnectionBody,
    type PostWhatsAppConnectionBody,
    type WhatsAppConnectionListItem,
} from '@/api/whatsapp';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getWhatsAppConnectionsAction(): Promise<WhatsAppConnectionListItem[]> {
    const session = await requireSession();
    return getWhatsAppConnections(buildHeaders(session));
}

export async function createWhatsAppConnectionAction(
    body: PostWhatsAppConnectionBody,
): Promise<WhatsAppConnectionListItem> {
    const session = await requireSession();
    return createWhatsAppConnection(body, buildHeaders(session));
}

export async function patchWhatsAppConnectionAction(
    id: string,
    body: PatchWhatsAppConnectionBody,
): Promise<WhatsAppConnectionListItem> {
    const session = await requireSession();
    return patchWhatsAppConnection(id, body, buildHeaders(session));
}

export async function deleteWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteWhatsAppConnection(id, buildHeaders(session));
}

export async function setDefaultWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return setDefaultWhatsAppConnection(id, buildHeaders(session));
}
