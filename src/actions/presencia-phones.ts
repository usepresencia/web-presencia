'use server';

import type { AuthorizedPhone } from '@/api/presencia-phones';
import { listAuthorizedPhones, setAuthorizedPhone } from '@/api/presencia-phones';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function listAuthorizedPhonesAction(): Promise<AuthorizedPhone[]> {
    const session = await requireSession();
    return listAuthorizedPhones(buildHeaders(session));
}

export async function setAuthorizedPhoneAction(
    id: string,
    phoneE164: string | null,
): Promise<void> {
    const session = await requireSession();
    return setAuthorizedPhone(id, phoneE164, buildHeaders(session));
}
