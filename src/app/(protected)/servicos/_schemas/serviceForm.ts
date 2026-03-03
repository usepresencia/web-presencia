/**
 * Schema Zod para formulário de serviço (criar/editar).
 *
 * @module serviceForm
 * @author agendaflow.com.br
 */
import { z } from 'zod';

export const serviceFormSchema = z.object({
    name: z.string().min(1, 'Preencha o nome do serviço').trim(),
    description: z.string(),
    durationMinutes: z.number().min(1, 'Duração deve ser de pelo menos 1 minuto'),
    price: z.number().min(0, 'Preço não pode ser negativo'),
    imageUrl: z.string(),
    isActive: z.boolean(),
});

export type ServiceFormSchema = z.infer<typeof serviceFormSchema>;

export function validateServiceForm(
    data: ServiceFormSchema,
): { success: true } | { success: false; message: string } {
    const result = serviceFormSchema.safeParse(data);
    if (result.success) return { success: true };
    const first = result.error.issues[0];
    return {
        success: false,
        message: first?.message ?? 'Verifique os campos do formulário.',
    };
}
