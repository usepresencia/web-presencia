/**
 * Cliente HTTP genérico para chamadas à API com token e tenant.
 *
 * @module client
 * @author agendaflow.com.br
 */

import { getBaseURL } from './config';

class ApiClient {
    private baseURL: string;
    private getToken: (() => Promise<string | null>) | null = null;
    private getTenantId: (() => string | null) | null = null;

    constructor(baseURL?: string) {
        this.baseURL = baseURL ?? getBaseURL();
    }

    setAuthTokenGetter(getToken: () => Promise<string | null>): void {
        this.getToken = getToken;
    }

    setTenantIdGetter(getTenantId: () => string | null): void {
        this.getTenantId = getTenantId;
    }

    async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const baseURL = this.baseURL;
        const url = `${baseURL}${endpoint}`;
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options?.headers as Record<string, string>),
        };
        if (baseURL.includes('ngrok')) {
            headers['ngrok-skip-browser-warning'] = 'true';
        }
        const token = this.getToken ? await this.getToken() : null;
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        const tenantId = this.getTenantId?.() ?? null;
        if (tenantId) {
            headers['x-tenant-id'] = tenantId;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15_000);

        let response: Response;
        let text: string;
        try {
            response = await fetch(url, {
                ...options,
                headers,
                signal: controller.signal,
            });
            text = await response.text();
        } catch (fetchError) {
            clearTimeout(timeoutId);
            const err = fetchError instanceof Error ? fetchError : new Error(String(fetchError));
            const msg = err.message || '';
            const isAbort = msg.includes('abort') || err.name === 'AbortError';
            const rethrow = new Error(isAbort ? 'Request timeout' : 'Network error') as Error & {
                status?: number;
            };
            rethrow.status = isAbort ? 408 : 0;
            throw rethrow;
        } finally {
            clearTimeout(timeoutId);
        }

        if (response.status === 401) {
            const error = new Error('Unauthorized') as Error & { status: number };
            error.status = 401;
            throw error;
        }

        if (response.status === 403) {
            const error = new Error('Forbidden') as Error & { status: number };
            error.status = 403;
            throw error;
        }

        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}`) as Error & { status: number };
            error.status = response.status;
            throw error;
        }

        if (response.status === 204 || text.trim() === '') {
            return undefined as T;
        }
        if (text.trimStart().startsWith('<')) {
            const error = new Error('Invalid response (HTML). Check API URL.') as Error & {
                status?: number;
            };
            if (process.env.NODE_ENV === 'development')
                console.warn('[ApiClient] HTML response, URL:', url);
            throw error;
        }
        try {
            return JSON.parse(text) as T;
        } catch {
            const error = new Error('Invalid response (not JSON).') as Error & { status?: number };
            if (process.env.NODE_ENV === 'development')
                console.warn('[ApiClient] Invalid JSON, URL:', url);
            throw error;
        }
    }

    async get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'GET' });
    }

    async post<T>(endpoint: string, data: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async put<T>(endpoint: string, data: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async patch<T>(endpoint: string, data: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    async delete<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();
