import { apiGet, apiPut } from './_client';

export interface AvailabilityItemDto {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export interface AvailabilityResponse {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export async function getMyAvailability(
    headers: Record<string, string>,
): Promise<AvailabilityResponse[]> {
    return apiGet<AvailabilityResponse[]>('/professional/me/availability', headers);
}

export async function putMyAvailability(
    items: AvailabilityItemDto[],
    headers: Record<string, string>,
): Promise<AvailabilityResponse[]> {
    return apiPut<AvailabilityResponse[]>('/professional/me/availability', { items }, headers);
}
