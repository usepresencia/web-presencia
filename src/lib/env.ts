/**
 * Variáveis de ambiente validadas com Zod.
 * Cliente: apenas NEXT_PUBLIC_* estão disponíveis.
 * Servidor: use getServerCloudinaryEnv() para API routes.
 *
 * @module env
 * @author agendaflow.com.br
 */
import { z } from 'zod';

const clientSchema = z.object({
    NEXT_PUBLIC_API_URL: z.string().optional().default('http://localhost:3333/api/v1'),
    NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional(),
    NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional(),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
    NEXT_PUBLIC_META_APP_ID: z.string().optional(),
    NEXT_PUBLIC_META_CONFIG_ID: z.string().optional(),
});

const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    NEXT_PUBLIC_META_APP_ID: process.env.NEXT_PUBLIC_META_APP_ID,
    NEXT_PUBLIC_META_CONFIG_ID: process.env.NEXT_PUBLIC_META_CONFIG_ID,
});

if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(
        `Variáveis de ambiente inválidas: ${JSON.stringify(msg)}. Verifique .env.local e reinicie o servidor.`,
    );
}

export const env = parsed.data;

/**
 * URL base da API — retorna caminho relativo proxied via next.config.ts rewrites.
 * O browser chama `/api/v1/*` na mesma origem do app; o Next.js server encaminha para o backend.
 * O valor real do backend é lido de `NEXT_PUBLIC_API_URL` exclusivamente pelo servidor (next.config.ts).
 */
export function getApiBaseUrl(): string {
    return '/api/v1';
}

/** App ID da Meta para WhatsApp Embedded Signup (pode ser META ou FACEBOOK). */
export function getMetaAppId(): string {
    return env.NEXT_PUBLIC_META_APP_ID ?? '';
}

/** Config ID do Flow de Embedded Signup no painel da Meta. */
export function getMetaConfigId(): string {
    return env.NEXT_PUBLIC_META_CONFIG_ID ?? '';
}

/**
 * Apenas para uso em API routes (servidor).
 * Valida e retorna credenciais Cloudinary para delete.
 */
export function getServerCloudinaryEnv(): {
    apiKey: string;
    apiSecret: string;
    cloudName: string;
} {
    const schema = z.object({
        CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY é obrigatório no servidor'),
        CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET é obrigatório no servidor'),
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z
            .string()
            .min(1, 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME é obrigatório'),
    });
    const result = schema.safeParse({
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    });
    if (!result.success) {
        const first = result.error.issues[0];
        throw new Error(
            first?.message ?? 'Configuração Cloudinary incompleta. Configure no .env do servidor.',
        );
    }
    return {
        apiKey: result.data.CLOUDINARY_API_KEY,
        apiSecret: result.data.CLOUDINARY_API_SECRET,
        cloudName: result.data.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    };
}
