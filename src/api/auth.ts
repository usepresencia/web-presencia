// src/api/auth.ts
import type { ApiClaimRedeemResponse, ApiSessionResponse } from '@/lib/auth/auth.types';
import { serverEnv } from '@/lib/config/env.server';
import { FIREBASE_IDENTITY_BASE_URL, FIREBASE_TOKEN_BASE_URL } from '@/lib/config/firebaseEmulator';

const FIREBASE_IDENTITY_URL = FIREBASE_IDENTITY_BASE_URL;
const FIREBASE_TOKEN_URL = FIREBASE_TOKEN_BASE_URL;

interface FirebaseErrorEnvelope {
    error?: { message?: string };
}

async function firebaseIdentityPost<T = void>(
    endpoint: string,
    body: Record<string, unknown>,
): Promise<T> {
    const res = await fetch(
        `${FIREBASE_IDENTITY_URL}/${endpoint}?key=${serverEnv.FIREBASE_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        },
    );
    if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as FirebaseErrorEnvelope;
        throw new Error(err?.error?.message ?? `FIREBASE_${endpoint.toUpperCase()}_FAILED`);
    }
    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
}

export interface FirebaseSignInResult {
    idToken: string;
    refreshToken: string;
    expiresIn: string;
    localId: string;
    email: string;
}

export interface FirebaseRefreshResult {
    id_token: string;
    refresh_token: string;
    expires_in: string;
}

/** POST /accounts:signInWithPassword — Firebase email+password sign-in */
export async function firebaseSignIn(
    email: string,
    password: string,
): Promise<FirebaseSignInResult> {
    const res = await fetch(
        `${FIREBASE_IDENTITY_URL}/accounts:signInWithPassword?key=${serverEnv.FIREBASE_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, returnSecureToken: true }),
        },
    );

    if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        throw new Error(err?.error?.message ?? 'SIGN_IN_FAILED');
    }

    return res.json() as Promise<FirebaseSignInResult>;
}

/** POST /token — Exchange refreshToken for a new idToken */
export async function firebaseRefreshToken(refreshToken: string): Promise<FirebaseRefreshResult> {
    const res = await fetch(`${FIREBASE_TOKEN_URL}/token?key=${serverEnv.FIREBASE_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`,
    });

    if (!res.ok) throw new Error('TOKEN_REFRESH_FAILED');
    return res.json() as Promise<FirebaseRefreshResult>;
}

/** POST /accounts:signInWithCustomToken — used in claim/activation flow */
export async function firebaseSignInWithCustomToken(
    customToken: string,
): Promise<FirebaseSignInResult> {
    const res = await fetch(
        `${FIREBASE_IDENTITY_URL}/accounts:signInWithCustomToken?key=${serverEnv.FIREBASE_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: customToken, returnSecureToken: true }),
        },
    );

    if (!res.ok) throw new Error('CUSTOM_TOKEN_SIGN_IN_FAILED');
    return res.json() as Promise<FirebaseSignInResult>;
}

/** POST /accounts:update — Update Firebase password */
export async function firebaseUpdatePassword(idToken: string, newPassword: string): Promise<void> {
    const res = await fetch(
        `${FIREBASE_IDENTITY_URL}/accounts:update?key=${serverEnv.FIREBASE_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken, password: newPassword, returnSecureToken: false }),
        },
    );

    if (!res.ok) throw new Error('PASSWORD_UPDATE_FAILED');
}

/** POST /auth/session — Exchange Firebase idToken for backend session */
export async function postAuthSession(idToken: string): Promise<ApiSessionResponse> {
    const res = await fetch(`${serverEnv.API_DOMAIN}/auth/session`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({}),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
    }

    return res.json() as Promise<ApiSessionResponse>;
}

/** POST /auth/claim — Activate account with custom token from billing */
export async function postAuthClaim(customToken: string): Promise<ApiSessionResponse> {
    const res = await fetch(`${serverEnv.API_DOMAIN}/auth/claim`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Internal-Secret': serverEnv.CLAIM_SESSION_SECRET,
        },
        body: JSON.stringify({ token: customToken }),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
    }

    return res.json() as Promise<ApiSessionResponse>;
}

/** POST /auth/claim/redeem — resgata o code de uso único e retorna sessão + tokens */
export async function postAuthClaimRedeem(code: string): Promise<ApiClaimRedeemResponse> {
    const res = await fetch(`${serverEnv.API_DOMAIN}/auth/claim/redeem`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Internal-Secret': serverEnv.CLAIM_SESSION_SECRET,
        },
        body: JSON.stringify({ code }),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
    }
    return res.json() as Promise<ApiClaimRedeemResponse>;
}

/** POST /accounts:resetPassword (no newPassword) — Validates oobCode and returns the account email */
export async function firebaseVerifyPasswordResetCode(oobCode: string): Promise<string> {
    const data = await firebaseIdentityPost<{ email: string }>('accounts:resetPassword', {
        oobCode,
    });
    return data.email;
}

/** POST /accounts:resetPassword (with newPassword) — Completes the password reset */
export async function firebaseConfirmPasswordReset(
    oobCode: string,
    newPassword: string,
): Promise<void> {
    await firebaseIdentityPost('accounts:resetPassword', { oobCode, newPassword });
}

/** POST /accounts:update with oobCode — Applies email verification or email recovery */
export async function firebaseApplyActionCode(oobCode: string): Promise<void> {
    await firebaseIdentityPost('accounts:update', { oobCode });
}

/** POST /accounts:sendOobCode — Firebase native password reset email */
export async function firebaseSendPasswordReset(email: string): Promise<void> {
    await firebaseIdentityPost('accounts:sendOobCode', {
        requestType: 'PASSWORD_RESET',
        email,
    });
}

/** POST /auth/setup-password — Set new password via backend (first login) */
export async function postAuthSetupPassword(
    idToken: string,
    newPassword: string,
): Promise<ApiSessionResponse> {
    const res = await fetch(`${serverEnv.API_DOMAIN}/auth/setup-password`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ password: newPassword }),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
    }

    return res.json() as Promise<ApiSessionResponse>;
}
