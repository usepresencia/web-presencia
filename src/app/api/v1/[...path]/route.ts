/**
 * Proxy universal para o backend — encaminha todas as chamadas /api/v1/* server-side.
 * Resolve o bloqueio CORS quando origens externas (ex: billing) redirecionam para o app.
 *
 * @module api/v1/proxy
 * @author agendaflow.com.br
 */

import { clientEnv } from '@/lib/config/env.client';
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = clientEnv.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api/v1';

/** Headers que não devem ser repassados ao backend. */
const SKIP_REQUEST_HEADERS = new Set(['host', 'connection', 'transfer-encoding', 'keep-alive']);
/** Headers que não devem ser repassados ao cliente na resposta. */
const SKIP_RESPONSE_HEADERS = new Set(['content-encoding', 'transfer-encoding', 'connection']);

async function proxy(req: NextRequest, params: { path: string[] }): Promise<NextResponse> {
    const path = params.path.join('/');
    const search = req.nextUrl.search;
    const url = `${BACKEND_URL}/${path}${search}`;

    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
        if (!SKIP_REQUEST_HEADERS.has(key.toLowerCase())) {
            headers[key] = value;
        }
    });
    // Necessário para o ngrok não interceptar com a página de aviso do browser.
    headers['ngrok-skip-browser-warning'] = 'true';

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body = hasBody ? await req.arrayBuffer() : undefined;

    let response: Response;
    try {
        response = await fetch(url, {
            method: req.method,
            headers,
            body: body ? Buffer.from(body) : undefined,
        });
    } catch {
        return NextResponse.json({ error: 'Backend unreachable' }, { status: 502 });
    }

    const responseBody = await response.arrayBuffer();
    const responseHeaders = new Headers();
    response.headers.forEach((value, key) => {
        if (!SKIP_RESPONSE_HEADERS.has(key.toLowerCase())) {
            responseHeaders.set(key, value);
        }
    });

    return new NextResponse(responseBody, {
        status: response.status,
        headers: responseHeaders,
    });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return proxy(req, await params);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return proxy(req, await params);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return proxy(req, await params);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    return proxy(req, await params);
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    return proxy(req, await params);
}
