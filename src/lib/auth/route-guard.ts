/**
 * Utilitário de guard para API routes do Next.js.
 * Verifica presença de sessão ativa antes de processar qualquer requisição.
 *
 * @module route-guard
 * @author agendaflow.com.br
 */
import type { NextRequest } from 'next/server';

/**
 * Verifica se a requisição tem sessão ativa (cookie agendaflow_session).
 * Usado em API routes do Next.js como barreira mínima de autenticação.
 * A validação real do token acontece no backend via /api/v1/*.
 */
export function requireSession(req: NextRequest | Request): boolean {
    // NextRequest (App Router) — acesso direto via cookies API
    if ('cookies' in req && typeof (req as NextRequest).cookies?.get === 'function') {
        return !!(req as NextRequest).cookies.get('agendaflow_session')?.value;
    }
    // Request padrão — lê o header Cookie
    const cookieHeader = req.headers.get('cookie') ?? '';
    return cookieHeader.split(';').some(c => c.trim().startsWith('agendaflow_session='));
}
