/**
 * Schema Zod para seletor de tenant (escolha de ambiente).
 *
 * @module tenantSelector
 * @author agendaflow.com.br
 */
import { z } from 'zod';

export const tenantSelectorSchema = z.object({
    selectedId: z.string().min(1, 'Selecione um ambiente'),
});

export function validateTenantSelector(data: {
    selectedId: string;
}): { success: true } | { success: false; message: string } {
    const result = tenantSelectorSchema.safeParse(data);
    if (result.success) return { success: true };
    const first = result.error.issues[0];
    return {
        success: false,
        message: first?.message ?? 'Selecione um ambiente.',
    };
}
