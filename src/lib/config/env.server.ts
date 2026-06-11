import { z } from 'zod/v4';

const schema = z.object({
    API_BASE_URL: z.string().min(1, 'API_BASE_URL é obrigatório'),
    FIREBASE_API_KEY: z.string().min(1, 'FIREBASE_API_KEY é obrigatório'),
    FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID é obrigatório'),
    CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY é obrigatório no servidor'),
    CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET é obrigatório no servidor'),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z
        .string()
        .min(1, 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME é obrigatório'),
});

function parseServerEnv() {
    const result = schema.safeParse({
        API_BASE_URL: process.env.API_BASE_URL,
        FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
        FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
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

/** @deprecated Use serverEnv.CLOUDINARY_* directly */
export function getServerCloudinaryEnv() {
    return {
        apiKey: serverEnv.CLOUDINARY_API_KEY,
        apiSecret: serverEnv.CLOUDINARY_API_SECRET,
        cloudName: serverEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    };
}
