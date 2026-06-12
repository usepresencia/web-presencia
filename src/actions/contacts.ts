// src/actions/contacts.ts
'use server';

import {
    createContact,
    deleteContact,
    listContacts,
    patchContact,
    type CreateContactDto,
    type ProfessionalContactDTO,
    type ProfessionalContactPatchBody,
} from '@/api/contacts';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const STAGES = ['new', 'engaged', 'customer', 'loyal', 'inactive'] as const;

const listParamsSchema = z.object({
    search: z.string().optional(),
    stage: z.enum(STAGES).optional(),
    tag: z.string().optional(),
    limit: z.number().int().positive().optional(),
    cursor: z.string().optional(),
});

const createSchema = z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phoneE164: z.string().optional(),
    tags: z.array(z.string()).optional(),
    stage: z.enum(STAGES).optional(),
});

const patchSchema = z.object({
    stage: z.enum(STAGES).optional(),
    tags: z.array(z.string()).optional(),
    isBlocked: z.boolean().optional(),
    name: z.string().optional(),
    email: z.string().optional(),
});

export async function listContactsAction(params: unknown): Promise<ProfessionalContactDTO[]> {
    const session = await requireSession();
    const validated = listParamsSchema.parse(params);
    return listContacts(validated, buildHeaders(session));
}

export async function createContactAction(body: unknown): Promise<ProfessionalContactDTO> {
    const session = await requireSession();
    const validated = createSchema.parse(body) as CreateContactDto;
    return createContact(validated, buildHeaders(session));
}

export async function patchContactAction(
    id: string,
    body: unknown,
): Promise<ProfessionalContactDTO> {
    const session = await requireSession();
    const validated = patchSchema.parse(body) as ProfessionalContactPatchBody;
    return patchContact(id, validated, buildHeaders(session));
}

export async function deleteContactAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteContact(id, buildHeaders(session));
}
