'use server';

import {
    createProfile,
    deleteProfile,
    getAllProfiles,
    getDefaultProfile,
    getProfile,
    setDefaultProfile,
    updateDefaultProfile,
    updateProfile,
    type AssistantProfileDTO,
    type AssistantProfileListItem,
    type AssistantProfileMode,
} from '@/api/assistant';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getDefaultProfileAction(
    mode: AssistantProfileMode = 'external',
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return getDefaultProfile(buildHeaders(session), mode);
}

export async function updateDefaultProfileAction(
    profile: Partial<AssistantProfileDTO>,
    mode: AssistantProfileMode = 'external',
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return updateDefaultProfile(profile, buildHeaders(session), mode);
}

export async function getAllProfilesAction(
    mode?: AssistantProfileMode,
): Promise<AssistantProfileListItem[]> {
    const session = await requireSession();
    return getAllProfiles(buildHeaders(session), mode);
}

export async function getProfileAction(id: string): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return getProfile(id, buildHeaders(session));
}

export async function createProfileAction(
    id: string,
    profile: AssistantProfileDTO,
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return createProfile(id, profile, buildHeaders(session));
}

export async function updateProfileAction(
    id: string,
    profile: Partial<AssistantProfileDTO>,
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return updateProfile(id, profile, buildHeaders(session));
}

export async function deleteProfileAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteProfile(id, buildHeaders(session));
}

export async function setDefaultProfileAction(id: string): Promise<{ success: boolean }> {
    const session = await requireSession();
    return setDefaultProfile(id, buildHeaders(session));
}
