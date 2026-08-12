/**
 * Rota de retorno do OAuth do Google Calendar: /oauth/google/calendar
 *
 * O backend redireciona para cá após o consentimento OAuth do Google,
 * tanto em caso de sucesso quanto de erro (?error=true).
 *
 * @module GoogleCalendarOAuthPage
 * @author presencia.com.br
 */

import { Suspense } from 'react';
import { GoogleCalendarOAuthHandler } from './_components/GoogleCalendarOAuthHandler';

export default function GoogleCalendarOAuthPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                </div>
            }
        >
            <GoogleCalendarOAuthHandler />
        </Suspense>
    );
}
