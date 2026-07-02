import { apiGet, apiPatch } from './_client';

export interface AuthorizedPhone {
    id: string;
    displayName: string;
    phoneE164: string | null;
}

export function listAuthorizedPhones(headers: Record<string, string>): Promise<AuthorizedPhone[]> {
    return apiGet<AuthorizedPhone[]>('/conversation/internal/phones', headers);
}

export function setAuthorizedPhone(
    id: string,
    phoneE164: string | null,
    headers: Record<string, string>,
): Promise<void> {
    return apiPatch<void>(`/conversation/internal/phones/${id}`, { phoneE164 }, headers);
}
