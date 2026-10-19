/**
 * Apoio ao SSO para apps externos: renova o ID token e monta a URL de callback com o token no fragmento.
 *
 * @module sso-redirect
 * @author presencia.com.br
 */

import { firebaseRefreshToken } from '@/api/auth';
import { cookies } from 'next/headers';
import { COOKIE_REFRESH } from './session';

/**
 * Renova o ID token do Firebase usando o refresh token da sessão.
 * @param sessionToken - Token atual da sessão, devolvido se a renovação falhar.
 * @returns ID token renovado, ou o token da sessão quando não há como renovar.
 */
export async function refreshIdToken(sessionToken: string): Promise<string> {
    try {
        const store = await cookies();
        const refreshToken = store.get(COOKIE_REFRESH)?.value;
        if (!refreshToken) return sessionToken;
        const result = await firebaseRefreshToken(refreshToken);
        return result.id_token;
    } catch {
        return sessionToken;
    }
}

/**
 * Monta a URL do callback de SSO com o token no fragmento, que não chega a servidores nem a logs.
 * @param domain - URL base do app de destino.
 * @param path - Caminho do callback no app de destino.
 * @param token - ID token do Firebase.
 * @returns URL completa do callback.
 */
export function buildFragmentCallbackUrl(domain: string, path: string, token: string): string {
    const url = new URL(path, domain);
    url.hash = `token=${token}`;
    return url.toString();
}
