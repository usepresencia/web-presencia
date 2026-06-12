// src/api/stats.ts
import { apiGet } from './_client';

export interface AutomationActivityEventDTO {
    id?: string;
    occurredAt: string;
    description: string;
}

export interface StatsWithAutomationActivityDTO {
    confirmed: number;
    scheduled: number;
    cancelled: number;
    activeContacts: number;
    automationActivity: AutomationActivityEventDTO[];
}

export async function getStatsWithAutomationActivity(
    headers: Record<string, string>,
): Promise<StatsWithAutomationActivityDTO> {
    return apiGet<StatsWithAutomationActivityDTO>(
        '/professional/me/stats?includeAutomationActivity=true',
        headers,
    );
}
