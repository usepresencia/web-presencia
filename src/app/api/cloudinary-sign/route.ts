/**
 * Rota de API para geração de assinatura de upload assinado no Cloudinary.
 * Mantém CLOUDINARY_API_SECRET exclusivamente no servidor.
 *
 * @module cloudinary-sign
 * @author agendaflow.com.br
 */
import { requireSession } from '@/lib/auth/route-guard';
import { getServerCloudinaryEnv } from '@/lib/env';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    if (!requireSession(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let apiKey: string;
    let apiSecret: string;
    let cloudName: string;
    try {
        const serverEnv = getServerCloudinaryEnv();
        apiKey = serverEnv.apiKey;
        apiSecret = serverEnv.apiSecret;
        cloudName = serverEnv.cloudName;
    } catch {
        return NextResponse.json(
            { error: 'Cloudinary sign não configurado (API key/secret ou cloud name)' },
            { status: 503 },
        );
    }

    let body: { folder?: string } = {};
    try {
        body = await request.json();
    } catch {
        // body vazio é válido
    }

    const folder = typeof body?.folder === 'string' ? body.folder.trim() : undefined;

    const timestamp = Math.floor(Date.now() / 1000);

    // Params assinados: exatamente os que serão enviados ao Cloudinary no upload
    // (excluindo file, api_key, resource_type, cloud_name)
    const paramsToSign: Record<string, string> = { timestamp: String(timestamp) };
    if (folder) paramsToSign.folder = folder;

    const toSign = Object.keys(paramsToSign)
        .sort()
        .map(k => `${k}=${paramsToSign[k]}`)
        .join('&');

    const crypto = await import('crypto');
    const signature = crypto
        .createHash('sha1')
        .update(toSign + apiSecret)
        .digest('hex');

    return NextResponse.json({ signature, timestamp, apiKey, cloudName });
}
