// src/actions/auth.ts
'use server';

import {
    firebaseApplyActionCode,
    firebaseConfirmPasswordReset,
    firebaseRefreshToken,
    firebaseSendPasswordReset,
    firebaseSignIn,
    firebaseSignInWithCustomToken,
    firebaseUpdatePassword,
    firebaseVerifyPasswordResetCode,
    postAuthClaim,
    postAuthClaimRedeem,
    postAuthSession,
    postAuthSetupPassword,
} from '@/api/auth';
import type { AuthResponse, LoginCredentials, SessionInfo } from '@/lib/auth/auth.types';
import {
    COOKIE_REFRESH,
    clearSessionCookies,
    getSession,
    getSessionInfo,
    mapApiResponseToSessionInfo,
    requireSession,
    setSessionCookies,
    updateTenantCookie,
} from '@/lib/auth/session';
import { Auth as AuthMessages, Errors as ErrorMessages } from '@/lib/errors/messages';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function loginAction(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
        const { idToken, refreshToken } = await firebaseSignIn(
            credentials.emailOrUsername,
            credentials.password,
        );

        const apiResponse = await postAuthSession(idToken);
        const sessionInfo = mapApiResponseToSessionInfo(apiResponse);

        if (!sessionInfo) {
            return { success: false, error: AuthMessages.notActivated };
        }

        if (sessionInfo.user.platformRole === 'INTERNAL_BILLING') {
            return { success: false, error: AuthMessages.billingAccessDenied };
        }

        await setSessionCookies({ idToken, refreshToken, sessionInfo });

        return { success: true, sessionInfo };
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (
            msg.includes('EMAIL_NOT_FOUND') ||
            msg.includes('INVALID_PASSWORD') ||
            msg.includes('INVALID_LOGIN_CREDENTIALS') ||
            msg.includes('INVALID_EMAIL')
        ) {
            return { success: false, error: AuthMessages.invalidCredentials };
        }
        return { success: false, error: AuthMessages.invalidCredentials };
    }
}

export async function logoutAction(): Promise<void> {
    await clearSessionCookies();
    redirect('/login');
}

export async function selectTenantAction(tenantId: string): Promise<void> {
    const info = await getSessionInfo();
    if (!info) redirect('/login');

    const isValid = info.tenants.some(t => t.tenantId === tenantId || t.id === tenantId);
    if (!isValid) throw new Error('Tenant inválido');

    await updateTenantCookie(tenantId);
}

export async function getSessionInfoAction(): Promise<SessionInfo | null> {
    return getSessionInfo();
}

export async function setupPasswordAction(newPassword: string): Promise<SessionInfo> {
    const session = await requireSession();

    if (!session.isFirstLogin) throw new Error(ErrorMessages.serverError);

    try {
        await firebaseUpdatePassword(session.token, newPassword);

        const apiResponse = await postAuthSetupPassword(session.token, newPassword);
        const sessionInfo = mapApiResponseToSessionInfo(apiResponse);
        if (!sessionInfo) throw new Error(ErrorMessages.serverError);

        const store = await cookies();
        const refreshToken = store.get(COOKIE_REFRESH)?.value ?? '';
        await setSessionCookies({ idToken: session.token, refreshToken, sessionInfo });

        return sessionInfo;
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg === ErrorMessages.serverError) throw err;
        throw new Error(ErrorMessages.serverError);
    }
}

export async function activateWithTokenAction(customToken: string): Promise<{
    tenantParam: string | null;
}> {
    try {
        const apiResponse = await postAuthClaim(customToken);
        const sessionInfo = mapApiResponseToSessionInfo(apiResponse);

        if (!sessionInfo) throw new Error(AuthMessages.notActivated);

        const { idToken, refreshToken } = await firebaseSignInWithCustomToken(customToken);
        await setSessionCookies({ idToken, refreshToken, sessionInfo });

        return { tenantParam: sessionInfo.currentTenantId ?? null };
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg === AuthMessages.notActivated) throw err;
        throw new Error(AuthMessages.notActivated);
    }
}

export async function activateWithCodeAction(code: string): Promise<{
    tenantParam: string | null;
}> {
    try {
        const apiResponse = await postAuthClaimRedeem(code);
        const sessionInfo = mapApiResponseToSessionInfo(apiResponse);

        if (!sessionInfo) throw new Error(AuthMessages.notActivated);

        if (sessionInfo.user.platformRole === 'INTERNAL_BILLING') {
            throw new Error(AuthMessages.billingAccessDenied);
        }

        await setSessionCookies({
            idToken: apiResponse.auth.idToken,
            refreshToken: apiResponse.auth.refreshToken,
            sessionInfo,
        });

        return { tenantParam: sessionInfo.currentTenantId ?? null };
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg === AuthMessages.billingAccessDenied) throw err;
        if (msg === AuthMessages.notActivated) throw err;
        throw new Error(AuthMessages.notActivated);
    }
}

export async function changePasswordAction(
    currentPassword: string,
    newPassword: string,
): Promise<void> {
    const session = await requireSession();
    if (!session.user.email) throw new Error(ErrorMessages.serverError);

    try {
        const { idToken, refreshToken } = await firebaseSignIn(session.user.email, currentPassword);
        await firebaseUpdatePassword(idToken, newPassword);

        const store = await cookies();
        const currentRefreshToken = store.get(COOKIE_REFRESH)?.value ?? refreshToken;
        await setSessionCookies({
            idToken,
            refreshToken: currentRefreshToken,
            sessionInfo: session,
        });
    } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (
            msg.includes('INVALID_PASSWORD') ||
            msg.includes('INVALID_LOGIN_CREDENTIALS') ||
            msg.includes('invalid-credential')
        ) {
            throw new Error(AuthMessages.invalidCredentials);
        }
        throw new Error(ErrorMessages.serverError);
    }
}

export async function verifyPasswordResetCodeAction(
    oobCode: string,
): Promise<{ success: true; email: string } | { success: false; error: string }> {
    try {
        const email = await firebaseVerifyPasswordResetCode(oobCode);
        return { success: true, email };
    } catch {
        return { success: false, error: AuthMessages.invalidActionCode };
    }
}

export async function confirmPasswordResetAction(
    oobCode: string,
    newPassword: string,
): Promise<AuthResponse> {
    try {
        await firebaseConfirmPasswordReset(oobCode, newPassword);
        return { success: true };
    } catch {
        return { success: false, error: AuthMessages.passwordResetFailed };
    }
}

export async function applyActionCodeAction(oobCode: string): Promise<AuthResponse> {
    try {
        await firebaseApplyActionCode(oobCode);
        return { success: true };
    } catch {
        return { success: false, error: AuthMessages.invalidActionCode };
    }
}

export async function sendPasswordResetAction(email: string): Promise<AuthResponse> {
    try {
        await firebaseSendPasswordReset(email);
        return { success: true };
    } catch {
        return { success: false, error: AuthMessages.passwordResetFailed };
    }
}

export async function getWsTokenAction(): Promise<string | null> {
    const session = await getSession();
    if (!session) return null;

    // Firebase idTokens expiram em 1h, mas o cookie de sessão dura 7 dias
    // (mesmo racional documentado em src/app/api/admin-redirect/route.ts).
    // Sempre tenta renovar antes de entregar o token pro WebSocket.
    let freshToken = session.token;
    try {
        const store = await cookies();
        const refreshToken = store.get(COOKIE_REFRESH)?.value;
        if (refreshToken) {
            const result = await firebaseRefreshToken(refreshToken);
            freshToken = result.id_token;
        }
    } catch {
        // Se a renovação falhar, cai de volta pro token existente —
        // o backend do WS rejeita se estiver mesmo expirado, e o loop
        // de reconexão (usePresenciaWebSocket.ts) tenta de novo em 3s.
    }

    return freshToken;
}
