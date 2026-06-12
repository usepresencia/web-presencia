'use server';

import { getStatsWithAutomationActivity, type StatsWithAutomationActivityDTO } from '@/api/stats';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getStatsWithAutomationActivityAction(): Promise<StatsWithAutomationActivityDTO> {
    const session = await requireSession();
    return getStatsWithAutomationActivity(buildHeaders(session));
}
