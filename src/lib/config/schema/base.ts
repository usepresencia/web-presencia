import { z } from 'zod';

export const phoneE164Schema = z
    .string()
    .regex(/^\+[1-9]\d{1,14}$/, 'Telefone deve estar no formato E.164');

export const emailSchema = z.email('E-mail inválido');

export const urlSchema = z.url('URL inválida');
