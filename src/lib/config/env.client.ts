import { z } from 'zod/v4';

const schema = z.object({
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
    NEXT_PUBLIC_META_APP_ID: z.string().optional(),
    NEXT_PUBLIC_META_CONFIG_ID: z.string().optional(),
    NEXT_PUBLIC_ADMIN_DOMAIN: z.url('NEXT_PUBLIC_ADMIN_DOMAIN deve ser uma URL válida').optional(),
    NEXT_PUBLIC_KONTAL_DOMAIN: z
        .url('NEXT_PUBLIC_KONTAL_DOMAIN deve ser uma URL válida')
        .optional(),
    NEXT_PUBLIC_OUVIDORIA_DOMAIN: z
        .url('NEXT_PUBLIC_OUVIDORIA_DOMAIN deve ser uma URL válida')
        .optional(),
    NEXT_PUBLIC_APP_VERSION: z.string().default('0.0.0'),
    NEXT_PUBLIC_API_DOMAIN: z.string().optional(),
});

function parseClientEnv() {
    // Skips validation during `next build` in CI/Docker where runtime vars aren't available.
    if (process.env.SKIP_ENV_VALIDATION) {
        return {} as z.infer<typeof schema>;
    }

    const parsed = schema.safeParse({
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
        NEXT_PUBLIC_META_APP_ID: process.env.NEXT_PUBLIC_META_APP_ID,
        NEXT_PUBLIC_META_CONFIG_ID: process.env.NEXT_PUBLIC_META_CONFIG_ID,
        NEXT_PUBLIC_ADMIN_DOMAIN: process.env.NEXT_PUBLIC_ADMIN_DOMAIN,
        NEXT_PUBLIC_KONTAL_DOMAIN: process.env.NEXT_PUBLIC_KONTAL_DOMAIN,
        NEXT_PUBLIC_OUVIDORIA_DOMAIN: process.env.NEXT_PUBLIC_OUVIDORIA_DOMAIN,
        NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
        NEXT_PUBLIC_API_DOMAIN: process.env.NEXT_PUBLIC_API_DOMAIN,
    });

    if (!parsed.success) {
        const msg = parsed.error.flatten().fieldErrors;
        throw new Error(
            `Variáveis de ambiente inválidas: ${JSON.stringify(msg)}. Verifique .env.local e reinicie o servidor.`,
        );
    }

    return parsed.data;
}

export const clientEnv = parseClientEnv();

export function getMetaAppId(): string {
    return clientEnv.NEXT_PUBLIC_META_APP_ID ?? '';
}

export function getMetaConfigId(): string {
    return clientEnv.NEXT_PUBLIC_META_CONFIG_ID ?? '';
}
