/**
 * Utilitários para horários e validação de conflito (horário personalizado).
 * A lista de slots exibida no modal vem da API GET /professional/me/slots.
 *
 * @module available-slots
 * @author agendaflow.com.br
 */

import type { ProfessionalAppointmentDTO } from '@/lib/api-client';

export interface AvailableSlot {
    /** Horário no formato "HH:mm" */
    time: string;
    /** Data/hora de início do slot em ISO (para o body do POST) */
    dateTime: string;
}

/** Converte "HH:mm" em minutos desde meia-noite. Exportado para uso no modal de horário personalizado. */
export function timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
}

/** Duração padrão de um agendamento existente quando não informada (minutos). */
const DEFAULT_APPOINTMENT_DURATION_MINUTES = 60;

/**
 * Retorna o fim de um agendamento em minutos desde meia-noite do dia.
 * Usa durationMinutes do DTO se existir; senão usa DEFAULT_APPOINTMENT_DURATION_MINUTES.
 */
function getAppointmentEndMinutes(
    date: Date,
    appointment: ProfessionalAppointmentDTO,
): number {
    const start = new Date(appointment.dateTime);
    const duration = appointment.durationMinutes ?? DEFAULT_APPOINTMENT_DURATION_MINUTES;
    const end = new Date(start.getTime() + duration * 60 * 1000);
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    return (end.getTime() - dayStart.getTime()) / (60 * 1000);
}

/** Início do agendamento em minutos desde meia-noite do dia. */
function getAppointmentStartMinutes(appointment: ProfessionalAppointmentDTO): number {
    const start = new Date(appointment.dateTime);
    return start.getHours() * 60 + start.getMinutes();
}

/**
 * Retorna o primeiro agendamento do dia que sobrepõe o intervalo [rangeStartMinutes, rangeEndMinutes].
 * Útil para validar horário personalizado antes de confirmar.
 */
export function getConflictingAppointment(
    date: Date,
    appointmentsOfDay: ProfessionalAppointmentDTO[],
    rangeStartMinutes: number,
    rangeEndMinutes: number,
): ProfessionalAppointmentDTO | null {
    for (const apt of appointmentsOfDay) {
        const aptStart = getAppointmentStartMinutes(apt);
        const aptEnd = getAppointmentEndMinutes(date, apt);
        if (rangeStartMinutes < aptEnd && rangeEndMinutes > aptStart) {
            return apt;
        }
    }
    return null;
}
