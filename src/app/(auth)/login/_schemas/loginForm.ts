/**
 * Schema Zod para formulário de login (e-mail/usuário e senha).
 *
 * @module loginForm
 * @author agendaflow.com.br
 */
import { z } from 'zod';

export const loginFormSchema = z.object({
    emailOrUsername: z.string().min(1, 'Por favor, preencha todos os campos.'),
    password: z.string().min(1, 'Por favor, preencha todos os campos.'),
});

export type LoginFormSchema = z.infer<typeof loginFormSchema>;

export function validateLoginForm(
    data: LoginFormSchema,
): { success: true } | { success: false; message: string } {
    const result = loginFormSchema.safeParse(data);
    if (result.success) return { success: true };
    const first = result.error.issues[0];
    return {
        success: false,
        message: first?.message ?? 'Por favor, preencha todos os campos.',
    };
}
