// src/actions/_client.ts
import type { Session } from '@/lib/auth/auth.types';

/** Builds Authorization and x-tenant-id headers from the server session. */
export function buildHeaders(session: Session): Record<string, string> {
    return {
        Authorization: `Bearer ${session.token}`,
        'x-tenant-id': session.currentTenantId,
        'Content-Type': 'application/json',
        // Prevents ngrok from intercepting server-side requests with its browser warning page.
        'ngrok-skip-browser-warning': 'true',
    };
}
