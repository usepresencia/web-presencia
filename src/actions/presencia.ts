'use server';

import {
    getPresenciaMetrics,
    type PresenciaMetricsDTO,
    type PresenciaMetricsParams,
} from '@/api/presencia';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getPresenciaMetricsAction(
    params: PresenciaMetricsParams = {},
): Promise<PresenciaMetricsDTO> {
    const session = await requireSession();
    return getPresenciaMetrics(params, buildHeaders(session));
}
