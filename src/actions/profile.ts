'use server';

import {
    createAddress,
    deleteAddress,
    getAddresses,
    getMyProfile,
    patchAddress,
    patchMyProfile,
    type CreateAddressBody,
    type ProfessionalAddressDTO,
    type ProfessionalProfile,
} from '@/api/profile';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getProfileAction(): Promise<ProfessionalProfile> {
    const session = await requireSession();
    return getMyProfile(buildHeaders(session));
}

export async function patchProfileAction(
    body: Partial<ProfessionalProfile>,
): Promise<ProfessionalProfile> {
    const session = await requireSession();
    return patchMyProfile(body, buildHeaders(session));
}

export async function getAddressesAction(): Promise<ProfessionalAddressDTO[]> {
    const session = await requireSession();
    return getAddresses(buildHeaders(session));
}

export async function createAddressAction(
    body: CreateAddressBody,
): Promise<ProfessionalAddressDTO> {
    const session = await requireSession();
    return createAddress(body, buildHeaders(session));
}

export async function patchAddressAction(
    id: string,
    body: Partial<CreateAddressBody>,
): Promise<ProfessionalAddressDTO> {
    const session = await requireSession();
    return patchAddress(id, body, buildHeaders(session));
}

export async function deleteAddressAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteAddress(id, buildHeaders(session));
}
