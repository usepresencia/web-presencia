/**
 * Rota de API para exclusão de imagens no Cloudinary a partir da URL.
 *
 * @module cloudinary-delete
 * @author agendaflow.com.br
 */
import { getServerCloudinaryEnv } from '@/lib/config/env.server';
import { NextResponse } from 'next/server';

/**
 * Extrai o public_id de uma URL do Cloudinary (com ou sem transformações).
 * Formato: .../upload/[transformation/][v123/]folder/path.ext → folder/path
 */
function getPublicIdFromUrl(url: string): string | null {
    try {
        const match = url.match(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(.+)$/);
        if (!match) return null;
        const rest = match[1];
        const segments = rest.split('/').filter(seg => {
            if (/^v\d+$/.test(seg)) return false;
            if (seg.includes(',')) return false;
            return true;
        });
        if (segments.length === 0) return null;
        const last = segments[segments.length - 1];
        segments[segments.length - 1] = last.replace(/\.[a-zA-Z0-9]+$/, '');
        return segments.join('/');
    } catch {
        return null;
    }
}

export async function POST(request: Request) {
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
            { error: 'Cloudinary delete não configurado (API key/secret ou cloud name)' },
            { status: 503 },
        );
    }

    let body: { url?: string };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Body JSON inválido' }, { status: 400 });
    }

    const url = body?.url;
    if (!url || typeof url !== 'string') {
        return NextResponse.json({ error: 'Campo url obrigatório' }, { status: 400 });
    }

    if (!url.includes('res.cloudinary.com') || !url.includes(cloudName)) {
        return NextResponse.json(
            { error: 'URL não é do Cloudinary deste projeto' },
            { status: 400 },
        );
    }

    const publicId = getPublicIdFromUrl(url);
    if (!publicId) {
        return NextResponse.json(
            { error: 'Não foi possível extrair public_id da URL' },
            { status: 400 },
        );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const crypto = await import('crypto');
    const params = new URLSearchParams({
        public_id: publicId,
        timestamp: String(timestamp),
    });
    const toSign = params.toString();
    const signature = crypto
        .createHash('sha1')
        .update(toSign + apiSecret)
        .digest('hex');

    const formData = new URLSearchParams();
    formData.set('public_id', publicId);
    formData.set('timestamp', String(timestamp));
    formData.set('signature', signature);
    formData.set('api_key', apiKey);

    const destroyUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`;
    const destroyRes = await fetch(destroyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
    });

    const text = await destroyRes.text();
    if (!destroyRes.ok) {
        let message = text;
        try {
            const json = JSON.parse(text) as { error?: { message?: string } };
            message = json.error?.message ?? text;
        } catch {
            if (text.length > 200) message = text.slice(0, 200);
        }
        return NextResponse.json(
            { error: `Cloudinary: ${message}` },
            { status: destroyRes.status >= 500 ? 502 : 400 },
        );
    }

    return NextResponse.json({ ok: true });
}
