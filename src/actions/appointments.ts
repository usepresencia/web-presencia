// src/actions/appointments.ts
'use server';

import {
    cancelAppointment,
    createAppointment,
    finalizeAppointment,
    getAppointmentById,
    getAppointmentStats,
    getPendingClientReviews,
    getRecentAppointments,
    getSlots,
    getUpcomingAppointments,
    listAppointments,
    sendAppointmentSignal,
    type AvailableSlotsResponse,
    type CreateAppointmentResponse,
    type PendingClientReviewDTO,
    type ProfessionalAppointmentDTO,
    type ProfessionalAppointmentStatsDTO,
} from '@/api/appointments';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const SIGNAL_TYPES = [
    'on_time',
    'late',
    'no_show_unreported',
    'easy_client',
    'difficult_client',
    'great_client',
] as const;

const listParamsSchema = z.object({
    status: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
});

const statsParamsSchema = z.object({
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
});

const createSchema = z.object({
    contactId: z.string().min(1),
    serviceId: z.string().min(1),
    dateTime: z.string().min(1),
    notes: z.string().optional(),
    price: z.number().optional(),
    addressSnapshot: z.string().optional(),
});

const slotsSchema = z.object({
    date: z.string().min(1),
    serviceId: z.string().optional(),
});

const signalSchema = z.object({
    signals: z.array(z.enum(SIGNAL_TYPES)).optional(),
});

export async function listAppointmentsAction(
    params: unknown,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    const validated = listParamsSchema.parse(params);
    return listAppointments(validated, buildHeaders(session));
}

export async function getUpcomingAppointmentsAction(
    limit = 5,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    return getUpcomingAppointments(limit, buildHeaders(session));
}

export async function getRecentAppointmentsAction(
    limit = 5,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    return getRecentAppointments(limit, buildHeaders(session));
}

export async function getAppointmentByIdAction(id: string): Promise<ProfessionalAppointmentDTO> {
    const session = await requireSession();
    return getAppointmentById(id, buildHeaders(session));
}

export async function cancelAppointmentAction(id: string): Promise<void> {
    const session = await requireSession();
    return cancelAppointment(id, buildHeaders(session));
}

export async function finalizeAppointmentAction(id: string): Promise<void> {
    const session = await requireSession();
    return finalizeAppointment(id, buildHeaders(session));
}

export async function createAppointmentAction(body: unknown): Promise<CreateAppointmentResponse> {
    const session = await requireSession();
    const validated = createSchema.parse(body);
    return createAppointment(validated, buildHeaders(session));
}

export async function getAppointmentStatsAction(
    params?: unknown,
): Promise<ProfessionalAppointmentStatsDTO> {
    const session = await requireSession();
    const validated = params ? statsParamsSchema.parse(params) : {};
    return getAppointmentStats(validated, buildHeaders(session));
}

export async function getPendingClientReviewsAction(): Promise<PendingClientReviewDTO[]> {
    const session = await requireSession();
    return getPendingClientReviews(buildHeaders(session));
}

export async function sendAppointmentSignalAction(id: string, body?: unknown): Promise<void> {
    const session = await requireSession();
    const validated = body ? signalSchema.parse(body) : {};
    return sendAppointmentSignal(id, validated, buildHeaders(session));
}

export async function getSlotsAction(params: unknown): Promise<AvailableSlotsResponse> {
    const session = await requireSession();
    const validated = slotsSchema.parse(params);
    return getSlots(validated.date, validated.serviceId, buildHeaders(session));
}
