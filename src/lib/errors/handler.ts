/**
 * Handler de erros e API de toast (showToast, handleError, fluxo loading/success/error).
 * O cliente não loga erros do servidor no console.
 * Nunca exibe mensagem crua ao usuário; usa mapeamento por status/código.
 *
 * @module handler
 * @author agendaflow.com.br
 */

import { getToastDismiss, getToastShow } from '@/lib/ui/toast-registry';
import type { ToasterProps } from '@/lib/ui/toast';
import { DEFAULT_ERROR, Errors } from './messages';

/** Erro com status HTTP (lançado pelo api-client). */
interface ErrorWithStatus extends Error {
    status?: number;
}

/**
 * Retorna mensagem amigável para o usuário. Nunca expõe mensagem crua da API.
 * Mapeia por status HTTP quando disponível; caso contrário usa mensagem genérica.
 */
export function normalizeErrorMessage(error: unknown): string {
        if (error instanceof Error) {
        const err = error as ErrorWithStatus;
        if (typeof err.status === 'number') {
            if (err.status === 401) return Errors.sessionExpired;
            if (err.status === 403) return Errors.forbidden;
            if (err.status === 404) return Errors.notFound;
            if (err.status === 408) return Errors.timeout;
            if (err.status === 0) return Errors.network;
            if (err.status >= 500) return Errors.serverError;
        }
        const msg = error.message || '';
        if (msg.includes('abort') || msg.includes('timeout') || msg.includes('Timeout')) return Errors.timeout;
        if (msg.includes('fetch') || msg.includes('network') || msg.includes('Network')) return Errors.network;
        if (process.env.NODE_ENV === 'development') {
            console.warn('[handleError] Raw message (não exibida ao usuário):', error.message);
        }
    }
    if (
        typeof error === 'object' &&
        error !== null &&
        ('message' in error || 'error' in error)
    ) {
        const err = error as { message?: string; error?: string };
        const raw = err.message ?? err.error;
        if (typeof raw === 'string' && process.env.NODE_ENV === 'development') {
            console.warn('[handleError] Raw message (não exibida ao usuário):', raw);
        }
    }
    return DEFAULT_ERROR;
}

/**
 * Exibe um toast com as props informadas.
 */
export function showToast(props: ToasterProps): void {
    getToastShow()?.(props);
}

/**
 * Dispensa todos os toasts (ex.: para remover o loading antes de exibir sucesso/erro).
 */
export function dismissToasts(): void {
    getToastDismiss()?.();
}

/**
 * Toast de loading (variante default). Uso: antes de operação assíncrona.
 */
export function showLoadingToast(options: {
    title: string;
    message?: string;
}): void {
    showToast({
        title: options.title,
        message: options.message ?? '',
        variant: 'default',
        duration: 999999,
    });
}

/**
 * Trata erro: normaliza mensagem e opcionalmente exibe toast. Não loga no console.
 */
export function handleError(
    error: unknown,
    options?: { message?: string; toast?: boolean },
): void {
    const message = options?.message ?? normalizeErrorMessage(error);
    if (options?.toast === true) {
        showToast({
            title: 'Erro',
            message,
            variant: 'error',
        });
    }
}
