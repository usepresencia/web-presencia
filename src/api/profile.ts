import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export interface ProfessionalProfile {
    allowOverrun?: boolean;
    bio?: string | null;
    photoUrl?: string | null;
    name?: string | null;
    phone?: string | null;
    phoneE164?: string | null;
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    [key: string]: unknown;
}

export interface ProfessionalAddressDTO {
    id: string;
    label?: string | null;
    street?: string | null;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city?: string | null;
    state?: string | null;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
    [key: string]: unknown;
}

export interface CreateAddressBody {
    label?: string | null;
    street: string;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city: string;
    state: string;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
}

export async function getMyProfile(headers: Record<string, string>): Promise<ProfessionalProfile> {
    return apiGet<ProfessionalProfile>('/professional/me', headers);
}

export async function patchMyProfile(
    body: Partial<ProfessionalProfile>,
    headers: Record<string, string>,
): Promise<ProfessionalProfile> {
    return apiPatch<ProfessionalProfile>('/professional/me', body, headers);
}

export async function getAddresses(
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO[]> {
    return apiGet<ProfessionalAddressDTO[]>('/professional/me/addresses', headers);
}

export async function createAddress(
    body: CreateAddressBody,
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO> {
    return apiPost<ProfessionalAddressDTO>('/professional/me/addresses', body, headers);
}

export async function patchAddress(
    id: string,
    body: Partial<CreateAddressBody>,
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO> {
    return apiPatch<ProfessionalAddressDTO>(`/professional/me/addresses/${id}`, body, headers);
}

export async function deleteAddress(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/addresses/${id}`, headers);
}
