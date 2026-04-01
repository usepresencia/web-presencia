/**
 * Middleware de autorização — protege rotas do dashboard verificando o cookie de sessão.
 * Roda no Edge Runtime (sem acesso a localStorage).
 *
 * @module middleware
 * @author agendaflow.com.br
 */

import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
    const hasSession = req.cookies.has('agendaflow_session');
    if (!hasSession) {
        return NextResponse.redirect(new URL('/login', req.url));
    }
    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*'],
};
