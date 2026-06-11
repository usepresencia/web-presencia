// src/api/contacts.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export type ProfessionalContactStage = 'new' | 'engaged' | 'customer' | 'loyal' | 'inactive';

export interface ProfessionalContactDTO {
    id: string;
    name: string | null;
    email: string | null;
    phoneE164: string | null;
    avatarUrl: string | null;
    source: string;
    stage: string;
    tags: string[];
    isBlocked: boolean;
    lastMessageAt: string | null;
    conversationId: string | null;
    lastMessagePreview: string | null;
}

export interface ProfessionalContactsListParams {
    search?: string;
    stage?: ProfessionalContactStage;
    tag?: string;
    limit?: number;
    cursor?: string;
}

export interface CreateContactDto {
    name?: string;
    email?: string;
    phoneE164?: string;
    tags?: string[];
    stage?: ProfessionalContactStage;
}

export interface ProfessionalContactPatchBody {
    stage?: ProfessionalContactStage;
    tags?: string[];
    isBlocked?: boolean;
    name?: string;
    email?: string;
}

interface ContactsListResponse {
    items: ProfessionalContactDTO[];
    nextCursor?: string | null;
}

export async function listContacts(
    params: ProfessionalContactsListParams,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO[]> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.stage) searchParams.set('stage', params.stage);
    if (params.tag) searchParams.set('tag', params.tag);
    if (params.limit != null) searchParams.set('limit', String(params.limit));
    if (params.cursor) searchParams.set('cursor', params.cursor);
    const query = searchParams.toString();
    const path = query ? `/professional/me/contacts?${query}` : '/professional/me/contacts';
    const data = await apiGet<ProfessionalContactDTO[] | ContactsListResponse>(path, headers);
    if (Array.isArray(data)) return data;
    return data.items ?? [];
}

export async function createContact(
    body: CreateContactDto,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO> {
    return apiPost<ProfessionalContactDTO>('/professional/me/contacts', body, headers);
}

export async function patchContact(
    id: string,
    body: ProfessionalContactPatchBody,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO> {
    return apiPatch<ProfessionalContactDTO>(`/professional/me/contacts/${id}`, body, headers);
}

export async function deleteContact(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/contacts/${id}`, headers);
}
