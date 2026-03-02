/**
 * Schema Zod para criação de agendamento (payload antes de chamar API).
 *
 * @module newAppointment
 * @author agendaflow.com.br
 */
import { z } from 'zod';

export const newAppointmentPayloadSchema = z.object({
    contactId: z.string().min(1, 'Contato é obrigatório'),
    serviceId: z.string().min(1, 'Selecione um serviço'),
    slotDateTime: z.string().min(1, 'Selecione data e horário'),
});

export type NewAppointmentPayload = z.infer<typeof newAppointmentPayloadSchema>;

export function validateNewAppointmentPayload(
    data: unknown,
): { success: true; data: NewAppointmentPayload } | { success: false; message: string } {
    const result = newAppointmentPayloadSchema.safeParse(data);
    if (result.success) return { success: true, data: result.data };
    const first = result.error.issues[0];
    return {
        success: false,
        message: first?.message ?? 'Verifique os dados do agendamento.',
    };
}
