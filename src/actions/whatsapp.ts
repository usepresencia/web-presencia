'use server';

import {
    createWhatsAppConnection,
    createWhatsAppTemplate,
    deleteWhatsAppConnection,
    deleteWhatsAppTemplate,
    getWhatsAppConnections,
    getWhatsAppDashboardStats,
    getWhatsAppTemplates,
    refreshWhatsAppConnection,
    regenerateEvolutionQrCode,
    setDefaultWhatsAppConnection,
    startEvolutionConnection,
    uploadWhatsAppTemplateMedia,
    type CreateWhatsAppTemplateBody,
    type PostWhatsAppConnectionBody,
    type StartEvolutionConnectionResult,
    type WhatsAppConnectionListItem,
    type WhatsAppDashboardStats,
    type WhatsAppTemplate,
} from '@/api/whatsapp';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getWhatsAppDashboardStatsAction(): Promise<WhatsAppDashboardStats> {
    const session = await requireSession();
    return getWhatsAppDashboardStats(buildHeaders(session));
}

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

export async function deleteWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteWhatsAppConnection(id, buildHeaders(session));
}

export async function setDefaultWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return setDefaultWhatsAppConnection(id, buildHeaders(session));
}

export async function refreshWhatsAppConnectionAction(
    id: string,
): Promise<WhatsAppConnectionListItem> {
    const session = await requireSession();
    return refreshWhatsAppConnection(id, buildHeaders(session));
}

export async function startEvolutionConnectionAction(): Promise<StartEvolutionConnectionResult> {
    const session = await requireSession();
    return startEvolutionConnection(buildHeaders(session));
}

export async function regenerateEvolutionQrCodeAction(
    id: string,
): Promise<{ qrCodeBase64: string }> {
    const session = await requireSession();
    return regenerateEvolutionQrCode(id, buildHeaders(session));
}

export async function getWhatsAppTemplatesAction(): Promise<WhatsAppTemplate[]> {
    const session = await requireSession();
    return getWhatsAppTemplates(buildHeaders(session));
}

export async function createWhatsAppTemplateAction(
    body: CreateWhatsAppTemplateBody,
): Promise<WhatsAppTemplate> {
    const session = await requireSession();
    return createWhatsAppTemplate(body, buildHeaders(session));
}

export async function deleteWhatsAppTemplateAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteWhatsAppTemplate(id, buildHeaders(session));
}

export async function uploadWhatsAppTemplateMediaAction(file: File): Promise<{ handle: string }> {
    const session = await requireSession();
    return uploadWhatsAppTemplateMedia(file, buildHeaders(session));
}
