# Auth Foundation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Firebase Client SDK + localStorage with httpOnly cookies and Server Actions, eliminating all credentials from the browser. Zero Trust: every server action reads the cookie independently.

**Architecture:** Login goes through a Server Action that calls Firebase REST API → backend `/auth/session` → sets httpOnly cookies. Middleware auto-refreshes the Firebase idToken using the stored refreshToken. `AuthProvider` reads session info via a single Server Action call on mount, never touches a token.

**Tech Stack:** Next.js 15 App Router, Server Actions (`"use server"`), `next/headers` cookies API, Firebase Auth REST API (no client SDK), Zod v4.

---

## File Map

### Created

| File                                                 | Responsibility                                                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/api/_client.ts`                                 | Typed fetch wrapper (server-only, stateless, no singletons)                                                       |
| `src/api/auth.ts`                                    | Firebase REST + backend `/auth/*` HTTP calls                                                                      |
| `src/actions/auth.ts`                                | loginAction, logoutAction, selectTenantAction, getSessionInfoAction, setupPasswordAction, activateWithTokenAction |
| `src/lib/auth/session.ts`                            | getSession, getSessionInfo, setSessionCookies, clearSessionCookies, updateTenantCookie                            |
| `src/app/(protected)/_components/ProtectedShell.tsx` | Client Component that manages mobile sidebar state (extracted from layout)                                        |

### Modified

| File                                                     | Change                                                                                      |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/lib/config/env.server.ts`                           | Add FIREBASE_API_KEY, FIREBASE_PROJECT_ID, API_BASE_URL                                     |
| `src/lib/config/env.client.ts`                           | Remove all NEXT*PUBLIC_FIREBASE*\* vars                                                     |
| `src/lib/auth/auth.types.ts`                             | Add SessionInfo (no token); AuthContextType uses SessionInfo; AuthResponse uses SessionInfo |
| `src/lib/providers/AuthProvider.tsx`                     | Remove Firebase, localStorage, DevAccessModal; call getSessionInfoAction on mount           |
| `src/app/(protected)/layout.tsx`                         | Convert to Server Component; use getSession(); render ProtectedShell                        |
| `src/middleware.ts`                                      | Check presencia-auth cookie; auto-refresh via presencia-refresh if expired                  |
| `src/app/(auth)/login/_components/LoginForm.tsx`         | Call loginAction instead of authService.login                                               |
| `src/app/(auth)/login/_components/SetupPasswordForm.tsx` | Call setupPasswordAction instead of authService.setupPassword                               |
| `src/app/auth/claim/_components/ClaimHandler.tsx`        | Call activateWithTokenAction instead of authService.activateWithToken                       |
| `next.config.ts`                                         | Add Content Security Policy headers                                                         |

### Deleted

| File                                 | Reason                                    |
| ------------------------------------ | ----------------------------------------- |
| `src/lib/firebase/config.ts` (+ dir) | Firebase client SDK removed               |
| `src/lib/auth/auth.service.ts`       | Replaced by src/actions/auth.ts           |
| `src/lib/auth/auth.storage.ts`       | localStorage replaced by httpOnly cookies |
| `src/lib/auth/auth.mappers.ts`       | Moved inline into session.ts              |
| `src/lib/dev/DevAccessModal.tsx`     | Dev uses real login against Docker        |
| `src/lib/dev/dev-session.ts`         | Dev stubs removed                         |

---

## Task 1 — Update env.server.ts

**Files:**

- Modify: `src/lib/config/env.server.ts`

- [ ] **Step 1: Replace the file content**

```ts
import { z } from 'zod/v4';

const schema = z.object({
    API_BASE_URL: z.string().min(1, 'API_BASE_URL é obrigatório'),
    FIREBASE_API_KEY: z.string().min(1, 'FIREBASE_API_KEY é obrigatório'),
    FIREBASE_PROJECT_ID: z.string().min(1, 'FIREBASE_PROJECT_ID é obrigatório'),
    CLOUDINARY_API_KEY: z.string().min(1, 'CLOUDINARY_API_KEY é obrigatório no servidor'),
    CLOUDINARY_API_SECRET: z.string().min(1, 'CLOUDINARY_API_SECRET é obrigatório no servidor'),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z
        .string()
        .min(1, 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME é obrigatório'),
});

function parseServerEnv() {
    const result = schema.safeParse({
        API_BASE_URL: process.env.API_BASE_URL,
        FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
        FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    });

    if (!result.success) {
        const first = result.error.issues[0];
        throw new Error(
            first?.message ?? 'Configuração de servidor incompleta. Verifique .env.local.',
        );
    }

    return result.data;
}

export const serverEnv = parseServerEnv();

/** @deprecated Use serverEnv.CLOUDINARY_* directly */
export function getServerCloudinaryEnv() {
    return {
        CLOUDINARY_API_KEY: serverEnv.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: serverEnv.CLOUDINARY_API_SECRET,
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: serverEnv.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    };
}
```

- [ ] **Step 2: Update `.env.local` — add new vars**

Add these lines (do not commit `.env.local`):

```
API_BASE_URL=http://localhost:3333/api/v1
FIREBASE_API_KEY=<same value as NEXT_PUBLIC_FIREBASE_API_KEY>
FIREBASE_PROJECT_ID=<same value as NEXT_PUBLIC_FIREBASE_PROJECT_ID>
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
cd /Users/cesarpisa/Projects/Presencia/web-agendaflow
npx tsc --noEmit 2>&1 | head -40
```

Expected: only errors related to files that still import the old `getServerCloudinaryEnv` function, not type errors in env.server.ts itself.

---

## Task 2 — Create src/api/\_client.ts

**Files:**

- Create: `src/api/_client.ts`

- [ ] **Step 1: Create directory and file**

```bash
mkdir -p /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/api
```

```ts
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
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "api/_client" | head -20
```

Expected: no errors in `src/api/_client.ts`.

---

## Task 3 — Create src/api/auth.ts

**Files:**

- Create: `src/api/auth.ts`

- [ ] **Step 1: Create the file**

```ts
// src/api/auth.ts
import type { ApiSessionResponse } from '@/lib/auth/auth.types';
import { serverEnv } from '@/lib/config/env.server';

const FIREBASE_IDENTITY_URL = 'https://identitytoolkit.googleapis.com/v1';
const FIREBASE_TOKEN_URL = 'https://securetoken.googleapis.com/v1';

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
    const res = await fetch(`${serverEnv.API_BASE_URL}/auth/session`, {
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
    const res = await fetch(`${serverEnv.API_BASE_URL}/auth/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: customToken }),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
    }

    return res.json() as Promise<ApiSessionResponse>;
}

/** POST /auth/setup-password — Set new password via backend (first login) */
export async function postAuthSetupPassword(
    idToken: string,
    newPassword: string,
): Promise<ApiSessionResponse> {
    const res = await fetch(`${serverEnv.API_BASE_URL}/auth/setup-password`, {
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
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "api/auth" | head -20
```

Expected: no errors in `src/api/auth.ts`.

---

## Task 4 — Update auth.types.ts

**Files:**

- Modify: `src/lib/auth/auth.types.ts`

The current `Session` type stores a `token` which the client should not see. We introduce `SessionInfo` (client-facing, no token) and keep `Session` for server-side use only.

- [ ] **Step 1: Replace the file**

```ts
// src/lib/auth/auth.types.ts

export type MembershipRole = 'ADMIN' | 'RECEPTION' | 'PROFESSIONAL' | 'CLIENT';

export type ApiSessionResponse =
    | { status: 'not_activated' }
    | {
          user: {
              id: string;
              firebaseUid: string;
              email: string | null;
              name: string | null;
              avatarUrl: string | null;
              isFounder: boolean;
          };
          tenants: Array<{
              tenantId: string;
              tenantName: string;
              tenantSlug: string | null;
              role: MembershipRole;
              isActive: boolean;
              joinedAt: string | null;
          }>;
          isFirstLogin: boolean;
      };

export interface User {
    id: string;
    email: string;
    name?: string;
    avatarUrl?: string;
}

export interface Tenant {
    id: string;
    tenantId: string;
    tenantName: string;
    tenantSlug?: string;
    role: MembershipRole;
    isActive: boolean;
    joinedAt?: string;
}

/** Client-facing session data — no token. */
export interface SessionInfo {
    user: User;
    tenants: Tenant[];
    currentTenantId: string;
    isFirstLogin: boolean;
}

/** Server-side session — includes token from httpOnly cookie. Never sent to client. */
export interface Session extends SessionInfo {
    token: string;
}

export interface LoginCredentials {
    emailOrUsername: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    sessionInfo?: SessionInfo;
    error?: string;
}

export interface AuthContextType {
    user: User | null;
    sessionInfo: SessionInfo | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    currentTenantId: string | null;
    isFirstLogin: boolean;
    login: (credentials: LoginCredentials) => Promise<AuthResponse>;
    logout: () => Promise<void>;
    selectTenant: (tenantId: string) => Promise<void>;
    setupPassword: (password: string) => Promise<void>;
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "auth.types" | head -20
```

Expected: type errors in files that still reference the old `Session` type with `.token` from the client — these will be fixed in later tasks.

---

## Task 5 — Create src/lib/auth/session.ts

**Files:**

- Create: `src/lib/auth/session.ts`

The cookie names match the middleware check. Refresh logic runs in the middleware (Task 10), so `getSession()` here only reads and decodes — no refresh needed.

- [ ] **Step 1: Create the file**

```ts
// src/lib/auth/session.ts
import { cookies } from 'next/headers';
import type { Session, SessionInfo, Tenant, User } from './auth.types';

export const COOKIE_AUTH = 'presencia-auth';
export const COOKIE_REFRESH = 'presencia-refresh';
export const COOKIE_SESSION = 'presencia-session';
export const COOKIE_TENANT = 'presencia-tenant';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds
const isProduction = process.env.NODE_ENV === 'production';

function decodeJwtPayload(token: string): Record<string, unknown> {
    try {
        const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
        return JSON.parse(Buffer.from(padded, 'base64').toString('utf-8')) as Record<
            string,
            unknown
        >;
    } catch {
        return {};
    }
}

/** Build Session from httpOnly cookies. Returns null if not authenticated. */
export async function getSession(): Promise<Session | null> {
    const store = await cookies();
    const token = store.get(COOKIE_AUTH)?.value;
    const sessionJson = store.get(COOKIE_SESSION)?.value;
    const tenantId = store.get(COOKIE_TENANT)?.value;

    if (!token || !sessionJson) return null;

    try {
        const sessionInfo = JSON.parse(sessionJson) as SessionInfo;
        const currentTenantId = tenantId ?? sessionInfo.currentTenantId;
        return { ...sessionInfo, token, currentTenantId };
    } catch {
        return null;
    }
}

/** Returns session without token — safe to pass to client. */
export async function getSessionInfo(): Promise<SessionInfo | null> {
    const store = await cookies();
    const sessionJson = store.get(COOKIE_SESSION)?.value;
    const tenantId = store.get(COOKIE_TENANT)?.value;

    if (!sessionJson) return null;

    try {
        const info = JSON.parse(sessionJson) as SessionInfo;
        return { ...info, currentTenantId: tenantId ?? info.currentTenantId };
    } catch {
        return null;
    }
}

/** Throws if not authenticated — use in Server Actions. */
export async function requireSession(): Promise<Session> {
    const session = await getSession();
    if (!session) throw new Error('Unauthorized');
    return session;
}

export interface SetSessionOptions {
    idToken: string;
    refreshToken: string;
    sessionInfo: SessionInfo;
}

/** Persists auth cookies after login. */
export async function setSessionCookies(opts: SetSessionOptions): Promise<void> {
    const store = await cookies();
    const base = {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict' as const,
        path: '/',
        maxAge: COOKIE_MAX_AGE,
    };

    store.set(COOKIE_AUTH, opts.idToken, base);
    store.set(COOKIE_REFRESH, opts.refreshToken, base);
    store.set(COOKIE_SESSION, JSON.stringify(opts.sessionInfo), base);
    store.set(COOKIE_TENANT, opts.sessionInfo.currentTenantId, base);
}

/** Clears all auth cookies on logout. */
export async function clearSessionCookies(): Promise<void> {
    const store = await cookies();
    store.delete(COOKIE_AUTH);
    store.delete(COOKIE_REFRESH);
    store.delete(COOKIE_SESSION);
    store.delete(COOKIE_TENANT);
}

/** Updates the active tenant cookie. */
export async function updateTenantCookie(tenantId: string): Promise<void> {
    const store = await cookies();
    store.set(COOKIE_TENANT, tenantId, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict',
        path: '/',
        maxAge: COOKIE_MAX_AGE,
    });
}

/** Maps ApiSessionResponse to SessionInfo. Returns null if account not activated. */
export function mapApiResponseToSessionInfo(
    api: import('./auth.types').ApiSessionResponse,
): SessionInfo | null {
    if ('status' in api) return null;

    const tenants: Tenant[] = api.tenants.map(t => ({
        id: t.tenantId,
        tenantId: t.tenantId,
        tenantName: t.tenantName,
        tenantSlug: t.tenantSlug ?? undefined,
        role: t.role,
        isActive: t.isActive,
        joinedAt: t.joinedAt ?? undefined,
    }));

    const user: User = {
        id: api.user.id,
        email: api.user.email ?? '',
        name: api.user.name ?? undefined,
        avatarUrl: api.user.avatarUrl ?? undefined,
    };

    return {
        user,
        tenants,
        currentTenantId: tenants[0]?.tenantId ?? '',
        isFirstLogin: api.isFirstLogin,
    };
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "auth/session" | head -20
```

Expected: no errors in `src/lib/auth/session.ts`.

---

## Task 6 — Create src/actions/auth.ts

**Files:**

- Create: `src/actions/auth.ts`

- [ ] **Step 1: Create directory and file**

```bash
mkdir -p /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/actions
```

```ts
// src/actions/auth.ts
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
    firebaseSignIn,
    firebaseSignInWithCustomToken,
    firebaseUpdatePassword,
    postAuthClaim,
    postAuthSession,
    postAuthSetupPassword,
} from '@/api/auth';
import {
    COOKIE_REFRESH,
    clearSessionCookies,
    getSessionInfo,
    mapApiResponseToSessionInfo,
    requireSession,
    setSessionCookies,
    updateTenantCookie,
} from '@/lib/auth/session';
import type { AuthResponse, LoginCredentials, SessionInfo } from '@/lib/auth/auth.types';
import { Auth as AuthMessages } from '@/lib/errors/messages';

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

    await firebaseUpdatePassword(session.token, newPassword);

    const apiResponse = await postAuthSetupPassword(session.token, newPassword);
    const sessionInfo = mapApiResponseToSessionInfo(apiResponse);
    if (!sessionInfo) throw new Error('Sessão inválida após setup de senha.');

    // Refresh the session cookies with updated isFirstLogin flag
    const store = await cookies();
    const refreshToken = store.get(COOKIE_REFRESH)?.value ?? '';
    await setSessionCookies({ idToken: session.token, refreshToken, sessionInfo });

    return sessionInfo;
}

export async function activateWithTokenAction(customToken: string): Promise<{
    tenantParam: string | null;
}> {
    const apiResponse = await postAuthClaim(customToken);
    const sessionInfo = mapApiResponseToSessionInfo(apiResponse);

    if (!sessionInfo) throw new Error(AuthMessages.notActivated);

    const { idToken, refreshToken } = await firebaseSignInWithCustomToken(customToken);
    await setSessionCookies({ idToken, refreshToken, sessionInfo });

    return { tenantParam: sessionInfo.currentTenantId ?? null };
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "actions/auth" | head -20
```

Expected: no errors in `src/actions/auth.ts`.

---

## Task 7 — Rewrite AuthProvider.tsx

**Files:**

- Modify: `src/lib/providers/AuthProvider.tsx`

- [ ] **Step 1: Replace the entire file**

```tsx
// src/lib/providers/AuthProvider.tsx
'use client';

import {
    getSessionInfoAction,
    loginAction,
    logoutAction,
    selectTenantAction,
    setupPasswordAction,
} from '@/actions/auth';
import type { AuthContextType, LoginCredentials, SessionInfo } from '@/lib/auth/auth.types';
import { useRouter } from 'next/navigation';
import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        getSessionInfoAction()
            .then(info => setSessionInfo(info))
            .finally(() => setIsLoading(false));
    }, []);

    const login = useCallback(async (credentials: LoginCredentials) => {
        setIsLoading(true);
        try {
            const result = await loginAction(credentials);
            if (result.success && result.sessionInfo) {
                setSessionInfo(result.sessionInfo);
            }
            return result;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        setIsLoading(true);
        await logoutAction();
        setSessionInfo(null);
        setIsLoading(false);
    }, []);

    const selectTenant = useCallback(
        async (tenantId: string) => {
            await selectTenantAction(tenantId);
            setSessionInfo(prev => (prev ? { ...prev, currentTenantId: tenantId } : null));
            router.push('/dashboard');
        },
        [router],
    );

    const setupPassword = useCallback(async (password: string) => {
        const updated = await setupPasswordAction(password);
        setSessionInfo(updated);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user: sessionInfo?.user ?? null,
                sessionInfo,
                isAuthenticated: !!sessionInfo?.user,
                isLoading,
                currentTenantId: sessionInfo?.currentTenantId ?? null,
                isFirstLogin: sessionInfo?.isFirstLogin ?? false,
                login,
                logout,
                selectTenant,
                setupPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "AuthProvider" | head -20
```

Expected: errors only in files that access the old `session` field or `applyDevRole` — these will be fixed in following tasks.

---

## Task 8 — Create ProtectedShell and convert layout to Server Component

**Files:**

- Create: `src/app/(protected)/_components/ProtectedShell.tsx`
- Modify: `src/app/(protected)/layout.tsx`

The current layout uses `"use client"` solely for mobile sidebar state. We extract that state into `ProtectedShell`.

- [ ] **Step 1: Create ProtectedShell.tsx**

```tsx
// src/app/(protected)/_components/ProtectedShell.tsx
'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';

interface ProtectedShellProps {
    children: ReactNode;
}

export function ProtectedShell({ children }: ProtectedShellProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    return (
        <div className="bg-card flex h-screen flex-col overflow-hidden md:flex-row">
            <Sidebar
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                onMobileClose={() => setMobileOpen(false)}
            />
            <div className="bg-muted md:border-primary/5 flex min-w-0 flex-1 flex-col overflow-hidden md:relative md:z-10 md:rounded-l-4xl md:border-l md:shadow-xl">
                <main className="bg-muted flex-1 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}
```

- [ ] **Step 2: Replace layout.tsx with a Server Component**

```tsx
// src/app/(protected)/layout.tsx
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { ProtectedShell } from './_components/ProtectedShell';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session) redirect('/login');

    return <ProtectedShell>{children}</ProtectedShell>;
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "protected.*layout\|ProtectedShell" | head -20
```

Expected: no errors in these two files.

---

## Task 9 — Update middleware.ts

The middleware now handles: (1) route protection via cookie presence, (2) transparent token refresh so Server Actions always receive a valid token.

**Files:**

- Modify: `src/middleware.ts`

- [ ] **Step 1: Replace the file**

```ts
// src/middleware.ts
import { type NextRequest, NextResponse } from 'next/server';

const COOKIE_AUTH = 'presencia-auth';
const COOKIE_REFRESH = 'presencia-refresh';
const FIREBASE_TOKEN_URL = `https://securetoken.googleapis.com/v1/token?key=${process.env.FIREBASE_API_KEY}`;
const PROTECTED_PATHS = [
    '/dashboard',
    '/agenda',
    '/contatos',
    '/servicos',
    '/expediente',
    '/presencia',
    '/painel-presencia',
    '/meu-perfil',
    '/configuracoes',
];

function decodeJwtPayload(token: string): { exp?: number } {
    try {
        const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(b64)) as { exp?: number };
    } catch {
        return {};
    }
}

function isTokenExpiredSoon(token: string): boolean {
    const { exp } = decodeJwtPayload(token);
    if (!exp) return true;
    // Refresh if token expires within 5 minutes
    return exp * 1000 < Date.now() + 5 * 60 * 1000;
}

async function refreshToken(
    refreshTokenValue: string,
): Promise<{ id_token: string; refresh_token: string } | null> {
    try {
        const res = await fetch(FIREBASE_TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshTokenValue)}`,
        });
        if (!res.ok) return null;
        return res.json() as Promise<{ id_token: string; refresh_token: string }>;
    } catch {
        return null;
    }
}

const COOKIE_BASE = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
};

export async function middleware(req: NextRequest): Promise<NextResponse> {
    const authToken = req.cookies.get(COOKIE_AUTH)?.value;
    const refresh = req.cookies.get(COOKIE_REFRESH)?.value;

    // No credentials at all — redirect to login
    if (!authToken && !refresh) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    // Token still valid — pass through
    if (authToken && !isTokenExpiredSoon(authToken)) {
        return NextResponse.next();
    }

    // Token expired or missing — try refresh
    if (!refresh) {
        return NextResponse.redirect(new URL('/login', req.url));
    }

    const refreshed = await refreshToken(refresh);
    if (!refreshed) {
        const res = NextResponse.redirect(new URL('/login', req.url));
        res.cookies.delete(COOKIE_AUTH);
        res.cookies.delete(COOKIE_REFRESH);
        return res;
    }

    const res = NextResponse.next();
    res.cookies.set(COOKIE_AUTH, refreshed.id_token, COOKIE_BASE);
    res.cookies.set(COOKIE_REFRESH, refreshed.refresh_token, COOKIE_BASE);
    return res;
}

export const config = {
    matcher: PROTECTED_PATHS.map(p => `${p}/:path*`),
};
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "middleware" | head -20
```

Expected: no errors in `src/middleware.ts`.

---

## Task 10 — Update LoginForm.tsx

**Files:**

- Modify: `src/app/(auth)/login/_components/LoginForm.tsx`

- [ ] **Step 1: Replace the `handleSubmit` logic and imports**

Replace only the top of the file — from the imports through the component close. Keep all JSX unchanged:

```tsx
// src/app/(auth)/login/_components/LoginForm.tsx
'use client';

import { loginAction } from '@/actions/auth';
import { showToast } from '@/lib/errors/handler';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Skeleton } from '@/lib/ui/Skeleton';
import { validateLoginForm } from '@/lib/config/schema/auth';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
    const { isLoading } = useAuth();
    const router = useRouter();
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        const validation = validateLoginForm({ emailOrUsername, password });
        if (!validation.success) {
            setError(validation.message);
            return;
        }

        setSubmitting(true);
        try {
            const result = await loginAction({ emailOrUsername, password });
            if (result.success) {
                router.push('/dashboard');
            } else {
                const message = result.error ?? AuthMessages.invalidCredentials;
                const isNotActivated = message === AuthMessages.notActivated;
                setError(message);
                showToast({
                    title: isNotActivated ? 'Conta não ativada' : 'Erro no login',
                    message,
                    variant: 'error',
                });
            }
        } finally {
            setSubmitting(false);
        }
    };
```

Keep all JSX below `handleSubmit` unchanged. Replace `disabled={isLoading}` with `disabled={submitting || isLoading}` on the submit button.

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "LoginForm" | head -20
```

---

## Task 11 — Update SetupPasswordForm.tsx

**Files:**

- Modify: `src/app/(auth)/login/_components/SetupPasswordForm.tsx`

- [ ] **Step 1: Replace the auth import and handler**

Find and replace the `setupPassword` usage. The form currently calls `useAuth().setupPassword(password)`. Change to:

```tsx
// src/app/(auth)/login/_components/SetupPasswordForm.tsx
'use client';

import { setupPasswordAction } from '@/actions/auth';
import { useAuth } from '@/lib/providers/AuthProvider';
// ... other imports unchanged
```

Replace the submit handler inside the component:

```tsx
const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // ... existing validation logic unchanged ...

    setIsLoading(true);
    try {
        await setupPasswordAction(password);
        router.push('/dashboard');
    } catch {
        setError('Erro ao definir a senha. Tente novamente.');
    } finally {
        setIsLoading(false);
    }
};
```

- [ ] **Step 2: Read the file first, then apply the edit**

```bash
cat src/app/\(auth\)/login/_components/SetupPasswordForm.tsx
```

Apply minimal changes — only swap `setupPassword` from `useAuth()` for the direct `setupPasswordAction` import.

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "SetupPasswordForm" | head -20
```

---

## Task 12 — Update ClaimHandler.tsx

**Files:**

- Modify: `src/app/auth/claim/_components/ClaimHandler.tsx`

- [ ] **Step 1: Replace the file**

```tsx
// src/app/auth/claim/_components/ClaimHandler.tsx
'use client';

import { activateWithTokenAction } from '@/actions/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export function ClaimHandler() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setError('Token de ativação não encontrado. Verifique o link e tente novamente.');
            return;
        }

        const tenant = searchParams.get('tenant');

        activateWithTokenAction(token)
            .then(() => {
                const params = new URLSearchParams({ setup: '1' });
                if (tenant) params.set('tenant', tenant);
                router.replace(`/login?${params.toString()}`);
            })
            .catch(() => {
                setError('Link de ativação inválido ou expirado. Solicite um novo link.');
            });
    }, [searchParams, router]);

    if (error) {
        return (
            <div className="flex min-h-screen items-center justify-center p-8">
                <div className="w-full max-w-md space-y-4 text-center">
                    <div className="bg-secondary ring-destructive/30 rounded-xl p-6 ring-1">
                        <p className="text-destructive text-sm font-medium">{error}</p>
                    </div>
                    <a href="/login" className="text-accent text-sm hover:opacity-80">
                        Voltar ao início
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                <p className="text-muted-foreground text-sm">Ativando sua conta…</p>
            </div>
        </div>
    );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "ClaimHandler" | head -20
```

---

## Task 13 — Update env.client.ts

**Files:**

- Modify: `src/lib/config/env.client.ts`

- [ ] **Step 1: Remove all NEXT*PUBLIC_FIREBASE*\* entries**

```ts
// src/lib/config/env.client.ts
import { z } from 'zod/v4';

const schema = z.object({
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
    NEXT_PUBLIC_META_APP_ID: z.string().optional(),
    NEXT_PUBLIC_ADMIN_PRESENCIA_URL: z.url().optional(),
    NEXT_PUBLIC_APP_VERSION: z.string().default('0.0.0'),
});

const parsed = schema.safeParse({
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    NEXT_PUBLIC_META_APP_ID: process.env.NEXT_PUBLIC_META_APP_ID,
    NEXT_PUBLIC_ADMIN_PRESENCIA_URL: process.env.NEXT_PUBLIC_ADMIN_PRESENCIA_URL,
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
});

if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(
        `Variáveis de ambiente inválidas: ${JSON.stringify(msg)}. Verifique .env.local e reinicie o servidor.`,
    );
}

export const clientEnv = parsed.data;

export function getMetaAppId(): string {
    return clientEnv.NEXT_PUBLIC_META_APP_ID ?? '';
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "env.client" | head -20
```

---

## Task 14 — Add Content Security Policy to next.config.ts

**Files:**

- Modify: `next.config.ts`

- [ ] **Step 1: Add headers function with CSP**

```ts
// next.config.ts
import type { NextConfig } from 'next';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('./package.json');

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://res.cloudinary.com;
  font-src 'self';
  connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com;
  frame-ancestors 'none';
`
    .replace(/\s{2,}/g, ' ')
    .trim();

const nextConfig: NextConfig = {
    output: 'standalone',
    reactCompiler: true,
    env: {
        NEXT_PUBLIC_APP_VERSION: pkg.version ?? '0.0.0',
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                ],
            },
        ];
    },
};

export default nextConfig;
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit 2>&1 | grep "next.config" | head -10
```

---

## Task 15 — Delete obsolete files

**Files:**

- Delete: `src/lib/firebase/` (directory)
- Delete: `src/lib/auth/auth.service.ts`
- Delete: `src/lib/auth/auth.storage.ts`
- Delete: `src/lib/auth/auth.mappers.ts`
- Delete: `src/lib/dev/DevAccessModal.tsx`
- Delete: `src/lib/dev/dev-session.ts`

- [ ] **Step 1: Delete files**

```bash
rm -rf /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/firebase
rm /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/auth/auth.service.ts
rm /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/auth/auth.storage.ts
rm /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/auth/auth.mappers.ts
rm /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/dev/DevAccessModal.tsx
rm /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/dev/dev-session.ts
```

- [ ] **Step 2: Check if lib/dev is now empty**

```bash
ls /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/dev/
```

If empty, remove the directory:

```bash
rmdir /Users/cesarpisa/Projects/Presencia/web-agendaflow/src/lib/dev/
```

---

## Task 16 — Full build verification

- [ ] **Step 1: TypeScript full check**

```bash
cd /Users/cesarpisa/Projects/Presencia/web-agendaflow && npx tsc --noEmit 2>&1
```

Expected: zero errors. Fix any remaining import errors (typically files that still import from `@/lib/api-client` for auth, or reference the old `session` field from `AuthContextType`).

- [ ] **Step 2: Start dev server and verify login flow**

```bash
npm run dev
```

Open `http://localhost:3000/login`. Verify:

- Login form renders without errors
- Submitting credentials calls `loginAction` (check Network tab — no client-side Firebase calls)
- Successful login sets `presencia-auth` and `presencia-session` cookies (check DevTools > Application > Cookies)
- Redirects to `/dashboard`
- Protected routes redirect to `/login` when cookies are absent

- [ ] **Step 3: Verify no Firebase credentials in browser**

In DevTools Console, run:

```js
Object.keys(window).filter(k => k.toLowerCase().includes('firebase'));
```

Expected: empty array (no Firebase globals in browser scope).

- [ ] **Step 4: Commit**

```bash
git add src/api/ src/actions/ src/lib/auth/session.ts src/lib/auth/auth.types.ts src/lib/providers/AuthProvider.tsx src/app/\(protected\)/layout.tsx src/app/\(protected\)/_components/ProtectedShell.tsx src/middleware.ts src/lib/config/env.server.ts src/lib/config/env.client.ts src/app/\(auth\)/login/_components/LoginForm.tsx src/app/\(auth\)/login/_components/SetupPasswordForm.tsx src/app/auth/claim/_components/ClaimHandler.tsx next.config.ts

git commit -m "$(cat <<'EOF'
refactor(auth): migra para Server Actions + httpOnly cookies, remove Firebase do browser

- src/api/auth.ts: Firebase REST API + backend /auth/* (server-only)
- src/actions/auth.ts: loginAction, logoutAction, setupPasswordAction, activateWithTokenAction
- src/lib/auth/session.ts: getSession/setSession via httpOnly cookies
- AuthProvider: remove Firebase SDK, remove localStorage, hidrata via getSessionInfoAction
- layout (protected): converte para Server Component com verificação de sessão
- middleware: auto-refresh de token Firebase via refreshToken em cookie
- CSP adicionado ao next.config.ts
- Remove: src/lib/firebase, auth.service, auth.storage, auth.mappers, DevAccessModal, dev-session

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
```

---

## Notas para Phase 2

Após esta fase estar funcionando e testada contra a API Docker local, o próximo plano cobre:

- `src/api/contacts.ts`, `appointments.ts`, `services.ts`, `stats.ts`, `availability.ts`, `profile.ts`, `conversations.ts`, `whatsapp.ts`, `google-calendar.ts`, `assistant.ts`
- `src/actions/` equivalentes para cada domínio
- Migração de todos os hooks React Query para chamar Server Actions
- Deleção completa de `src/lib/api-client/`
