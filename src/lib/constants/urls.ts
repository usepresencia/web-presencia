/**
 * URLs externas de marketing e produção
 *
 * @module urls
 * @author agendaflow.com.br
 */

// Domínio principal do AgendaFlow
const AGENDAFLOW_BASE = 'https://use.agendaflow.com.br';

/**
 * URLs públicas de marketing e redirects
 */
export const EXTERNAL_URLS = {
    // Recuperação de senha
    recoverPassword: `${AGENDAFLOW_BASE}/recover-password`,

    // Checkout/Planos
    checkout: `${AGENDAFLOW_BASE}/checkout`,

    // Homepage
    home: AGENDAFLOW_BASE,
} as const;
