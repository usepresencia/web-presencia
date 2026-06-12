// src/api/_client.ts
import { serverEnv } from '@/lib/config/env.server';

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
    method: HttpMethod;
    body?: unknown;
    headers: Record<string, string>;
}

function safeParseErrorMessage(text: string): string | null {
    try {
        const json = JSON.parse(text);
        return (json.message as string) ?? (json.error as string) ?? null;
    } catch {
        return text.length < 300 ? text.trim() || null : null;
    }
}

async function request<T>(path: string, options: RequestOptions): Promise<T> {
    const url = `${serverEnv.API_BASE_URL}${path}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15_000);

    let response: Response;
    let text: string;

    try {
        response = await fetch(url, {
            method: options.method,
            headers: { 'Content-Type': 'application/json', ...options.headers },
            body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
            signal: controller.signal,
        });
        text = await response.text();
    } catch (err) {
        clearTimeout(timeoutId);
        const isAbort =
            err instanceof Error && (err.name === 'AbortError' || err.message.includes('abort'));
        throw new ApiError(isAbort ? 408 : 0, isAbort ? 'Request timeout' : 'Network error');
    } finally {
        clearTimeout(timeoutId);
    }

    if (response.status === 401) throw new ApiError(401, 'Unauthorized');
    if (response.status === 403) throw new ApiError(403, 'Forbidden');

    if (!response.ok) {
        const msg = safeParseErrorMessage(text) ?? `HTTP ${response.status}`;
        throw new ApiError(response.status, msg);
    }

    if (response.status === 204 || text.trim() === '') return undefined as T;

    try {
        return JSON.parse(text) as T;
    } catch {
        throw new ApiError(500, 'Resposta inválida da API (não é JSON).');
    }
}

export const apiGet = <T>(path: string, headers: Record<string, string>): Promise<T> =>
    request<T>(path, { method: 'GET', headers });

export const apiPost = <T>(
    path: string,
    body: unknown,
    headers: Record<string, string>,
): Promise<T> => request<T>(path, { method: 'POST', body, headers });

export const apiPut = <T>(
    path: string,
    body: unknown,
    headers: Record<string, string>,
): Promise<T> => request<T>(path, { method: 'PUT', body, headers });

export const apiPatch = <T>(
    path: string,
    body: unknown,
    headers: Record<string, string>,
): Promise<T> => request<T>(path, { method: 'PATCH', body, headers });

export const apiDelete = (path: string, headers: Record<string, string>): Promise<void> =>
    request<void>(path, { method: 'DELETE', headers });
