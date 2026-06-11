'use server';

import {
    createService,
    deleteService,
    listServices,
    updateService,
    type ProfessionalServiceDTO,
} from '@/api/services';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const createSchema = z.object({
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    durationMinutes: z.number().int().min(1),
    price: z.number().min(0),
    imageUrl: z.string().nullable().optional(),
});

const updateSchema = z.object({
    name: z.string().min(1).optional(),
    description: z.string().nullable().optional(),
    durationMinutes: z.number().int().min(1).optional(),
    price: z.number().min(0).optional(),
    imageUrl: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
});

export async function listServicesAction(
    includeInactive = false,
): Promise<ProfessionalServiceDTO[]> {
    const session = await requireSession();
    return listServices(includeInactive, buildHeaders(session));
}

export async function createServiceAction(body: unknown): Promise<ProfessionalServiceDTO> {
    const session = await requireSession();
    const validated = createSchema.parse(body);
    return createService(validated, buildHeaders(session));
}

export async function updateServiceAction(
    id: string,
    body: unknown,
): Promise<ProfessionalServiceDTO> {
    const session = await requireSession();
    const validated = updateSchema.parse(body);
    return updateService(id, validated, buildHeaders(session));
}

export async function deleteServiceAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteService(id, buildHeaders(session));
}
