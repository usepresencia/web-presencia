// src/api/appointments.ts
import { apiGet, apiPost } from './_client';

export type AppointmentStatus = 'pending' | 'confirmed' | 'finalized' | 'cancelled';

export type ProfessionalSignalType =
    | 'on_time'
    | 'late'
    | 'no_show_unreported'
    | 'easy_client'
    | 'difficult_client'
    | 'great_client';

export interface ProfessionalAppointmentDTO {
    id: string;
    dateTime: string;
    status: AppointmentStatus;
    notes?: string | null;
    professionalProfileId?: string;
    serviceId?: string | null;
    serviceName?: string | null;
    clientName?: string | null;
    contactName?: string | null;
    contactStage?: string | null;
    contactAvatarUrl?: string | null;
    cancellationReason?: string | null;
    addressSnapshot?: string | null;
    price?: number | null;
    priceCents?: number | null;
    durationMinutes?: number | null;
}

export interface ProfessionalAppointmentsParams {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface CreateAppointmentBody {
    contactId: string;
    serviceId: string;
    dateTime: string;
    notes?: string;
    price?: number;
    addressSnapshot?: string;
}

export interface CreateAppointmentResponse {
    id: string;
}

export interface SubmitSignalBody {
    signals?: ProfessionalSignalType[];
}

export interface PendingClientReviewDTO {
    appointmentId: string;
    serviceName: string | null;
    date: string;
    clientName: string | null;
}

export interface ProfessionalAppointmentStatsDTO {
    pending: number;
    confirmed: number;
    finalized: number;
    cancelled: number;
    remainingHours?: number;
    estimatedRevenueCents?: number;
}

export interface AvailableSlotsResponse {
    standardStarts: string[];
    quickFitStarts: string[];
}

function toLocalDateOnly(isoOrDate: string): string {
    const d = new Date(isoOrDate);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export async function listAppointments(
    params: ProfessionalAppointmentsParams,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.set('status', params.status);
    if (params.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) searchParams.set('dateTo', params.dateTo);
    const query = searchParams.toString();
    const path = query ? `/professional/me/appointments?${query}` : '/professional/me/appointments';
    return apiGet<ProfessionalAppointmentDTO[]>(path, headers);
}

export async function getUpcomingAppointments(
    limit: number,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    return apiGet<ProfessionalAppointmentDTO[]>(
        `/professional/me/appointments/upcoming?limit=${limit}`,
        headers,
    );
}

export async function getRecentAppointments(
    limit: number,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    return apiGet<ProfessionalAppointmentDTO[]>(
        `/professional/me/appointments/recent?limit=${limit}`,
        headers,
    );
}

export async function getAppointmentById(
    id: string,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO> {
    return apiGet<ProfessionalAppointmentDTO>(`/professional/me/appointments/${id}`, headers);
}

export async function cancelAppointment(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/cancel`, {}, headers);
}

export async function finalizeAppointment(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/finalize`, {}, headers);
}

export async function createAppointment(
    body: CreateAppointmentBody,
    headers: Record<string, string>,
): Promise<CreateAppointmentResponse> {
    return apiPost<CreateAppointmentResponse>('/professional/me/appointments', body, headers);
}

export async function getAppointmentStats(
    params: { dateFrom?: string; dateTo?: string },
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentStatsDTO> {
    const searchParams = new URLSearchParams();
    if (params.dateFrom) searchParams.set('dateFrom', toLocalDateOnly(params.dateFrom));
    if (params.dateTo) searchParams.set('dateTo', toLocalDateOnly(params.dateTo));
    const query = searchParams.toString();
    const path = query
        ? `/professional/me/appointments/stats?${query}`
        : '/professional/me/appointments/stats';
    return apiGet<ProfessionalAppointmentStatsDTO>(path, headers);
}

export async function getPendingClientReviews(
    headers: Record<string, string>,
): Promise<PendingClientReviewDTO[]> {
    return apiGet<PendingClientReviewDTO[]>('/professional/me/pending-client-reviews', headers);
}

export async function sendAppointmentSignal(
    id: string,
    body: SubmitSignalBody,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/signal`, body, headers);
}

export async function getSlots(
    date: string,
    serviceId: string | undefined,
    headers: Record<string, string>,
): Promise<AvailableSlotsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set('date', date);
    if (serviceId) searchParams.set('serviceId', serviceId);
    return apiGet<AvailableSlotsResponse>(
        `/professional/me/slots?${searchParams.toString()}`,
        headers,
    );
}
