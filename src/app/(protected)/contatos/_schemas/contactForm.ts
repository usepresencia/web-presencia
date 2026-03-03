/**
 * Schema Zod para formulário de contato (criar/editar/reativar).
 *
 * @module contactForm
 * @author agendaflow.com.br
 */
import { z } from 'zod';

const E164_REGEX = /^\+[1-9]\d{1,14}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STAGES = ['new', 'engaged', 'customer', 'loyal', 'inactive'] as const;

export const contactFormSchema = z.object({
    name: z.string(),
    email: z
        .string()
        .refine(v => !v.trim() || EMAIL_REGEX.test(v.trim()), {
            message: 'Informe um e-mail válido.',
        }),
    phoneE164: z
        .string()
        .refine(v => !v.trim() || E164_REGEX.test(v.trim()), {
            message: 'Telefone deve estar no formato E.164 (ex.: +5511999999999).',
        }),
    tagsStr: z.string(),
    stage: z.enum(STAGES),
    isBlocked: z.boolean(),
});

export type ContactFormSchema = z.infer<typeof contactFormSchema>;

export function validateContactForm(data: ContactFormSchema): { success: true } | { success: false; message: string } {
    const result = contactFormSchema.safeParse(data);
    if (result.success) return { success: true };
    const first = result.error.issues[0];
    return {
        success: false,
        message: first?.message ?? 'Verifique os campos do formulário.',
    };
}
