import { z } from 'zod/v4';

const schema = z.object({
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
    NEXT_PUBLIC_META_APP_ID: z.string().optional(),
    NEXT_PUBLIC_ADMIN_PRESENCIA_URL: z.url().optional(),
    NEXT_PUBLIC_APP_VERSION: z.string().default('0.0.0'),
    NEXT_PUBLIC_API_URL: z.string().optional(),
});

const parsed = schema.safeParse({
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    NEXT_PUBLIC_META_APP_ID: process.env.NEXT_PUBLIC_META_APP_ID,
    NEXT_PUBLIC_ADMIN_PRESENCIA_URL: process.env.NEXT_PUBLIC_ADMIN_PRESENCIA_URL,
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(
        `Variáveis de ambiente inválidas: ${JSON.stringify(msg)}. Verifique .env.local e reinicie o servidor.`,
    );
}

export const clientEnv = parsed.data;

export function getMetaAppId(): string {
    return clientEnv.NEXT_PUBLIC_META_APP_ID ?? '';
}

/** @deprecated Será removido na Fase 4 junto com src/lib/api-client/ */
export function getApiBaseUrl(): string {
    return '/api/v1';
}
