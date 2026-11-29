import { z } from 'zod/v4';

const schema = z.object({
    API_DOMAIN: z.string().min(1, 'API_DOMAIN é obrigatório'),
    KONTAL_API_URL: z.url().optional(),
    APP_DOMAIN: z.string().optional(),
    FIREBASE_API_KEY: z.string().min(1, 'FIREBASE_API_KEY é obrigatório'),
    FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID é obrigatório'),
    CLAIM_SESSION_SECRET: z.string().min(1, 'CLAIM_SESSION_SECRET é obrigatório'),
    CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY é obrigatório no servidor'),
    CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET é obrigatório no servidor'),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z
        .string()
        .min(1, 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME é obrigatório'),
});

function parseServerEnv() {
    // Skips validation during `next build` in CI/Docker where runtime vars aren't available.
    if (process.env.SKIP_ENV_VALIDATION) {
        return {} as z.infer<typeof schema>;
    }

    const result = schema.safeParse({
        API_DOMAIN: process.env.API_DOMAIN,
        APP_DOMAIN: process.env.APP_DOMAIN,
        KONTAL_API_URL: process.env.KONTAL_API_URL || undefined,
        FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
        FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
        CLAIM_SESSION_SECRET: process.env.CLAIM_SESSION_SECRET,
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    });

    if (!result.success) {
        const first = result.error.issues[0];
        throw new Error(
            first?.message ?? 'Configuração de servidor incompleta. Verifique .env.local.',
        );
    }

    return result.data;
}

export const serverEnv = parseServerEnv();
