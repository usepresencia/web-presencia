/**
 * Cliente API para contatos do profissional (stage, tags, bloqueio).
 *
 * @module professional-contacts
 * @author agendaflow.com.br
 */
import { apiClient } from './client';

export type ProfessionalContactStage =
    | 'new'
    | 'engaged'
    | 'customer'
    | 'loyal'
    | 'inactive';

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

export interface ProfessionalContactsListResponse {
    items: ProfessionalContactDTO[];
    nextCursor?: string | null;
}

/**
 * GET /professional/me/contacts
 * Lista contatos do tenant com filtros e paginação cursor-based.
 */
export async function getProfessionalContacts(
    params?: ProfessionalContactsListParams,
): Promise<ProfessionalContactDTO[]> {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.stage) searchParams.set('stage', params.stage);
    if (params?.tag) searchParams.set('tag', params.tag);
    if (params?.limit != null) searchParams.set('limit', String(params.limit));
    if (params?.cursor) searchParams.set('cursor', params.cursor);
    const query = searchParams.toString();
    const endpoint = query
        ? `/professional/me/contacts?${query}`
        : '/professional/me/contacts';
    const data = await apiClient.get<ProfessionalContactDTO[] | ProfessionalContactsListResponse>(
        endpoint,
    );
    if (Array.isArray(data)) return data;
    return data.items ?? [];
}

/**
 * POST /professional/me/contacts
 * Cria contato manualmente. Com o mesmo phoneE164 de um contato soft-deleted, o backend restaura e aplica o body.
 */
export async function createProfessionalContact(
    body: CreateContactDto,
): Promise<ProfessionalContactDTO> {
    return apiClient.post<ProfessionalContactDTO>('/professional/me/contacts', body);
}

/**
 * PATCH /professional/me/contacts/:id
 * Atualiza contato (stage, tags, isBlocked, name, email).
 */
export async function patchProfessionalContact(
    id: string,
    body: ProfessionalContactPatchBody,
): Promise<ProfessionalContactDTO> {
    return apiClient.patch<ProfessionalContactDTO>(
        `/professional/me/contacts/${id}`,
        body,
    );
}

/**
 * DELETE /professional/me/contacts/:id
 * Exclui o contato (soft delete no backend).
 */
export async function deleteProfessionalContact(id: string): Promise<void> {
    await apiClient.delete<void>(`/professional/me/contacts/${id}`);
}

export const professionalContactsApi = {
    list: getProfessionalContacts,
    create: createProfessionalContact,
    patch: patchProfessionalContact,
    delete: deleteProfessionalContact,
};
