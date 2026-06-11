'use server';

import {
    getMyAvailability,
    putMyAvailability,
    type AvailabilityItemDto,
    type AvailabilityResponse,
} from '@/api/availability';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getAvailabilityAction(): Promise<AvailabilityResponse[]> {
    const session = await requireSession();
    return getMyAvailability(buildHeaders(session));
}

export async function putAvailabilityAction(
    items: AvailabilityItemDto[],
): Promise<AvailabilityResponse[]> {
    const session = await requireSession();
    return putMyAvailability(items, buildHeaders(session));
}
