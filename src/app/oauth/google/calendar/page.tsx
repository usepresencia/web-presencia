'use client';

import { useEffect } from 'react';

export default function GoogleCalendarOAuthSuccessPage() {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const error = params.get('error');

        // Comunica resultado à janela pai antes de fechar.
        // O backend já validou o state e processou o code OAuth;
        // aqui apenas sinalizamos sucesso ou falha (ex: access_denied do Google).
        if (window.opener && typeof window.opener.postMessage === 'function') {
            if (error) {
                window.opener.postMessage(
                    { type: 'OAUTH_GOOGLE_CALENDAR_ERROR', error },
                    window.location.origin,
                );
            } else {
                window.opener.postMessage(
                    { type: 'OAUTH_GOOGLE_CALENDAR_SUCCESS' },
                    window.location.origin,
                );
            }
        }

        window.close();
    }, []);

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
            }}
        >
            <p>Conectando... Esta janela fechará automaticamente.</p>
        </div>
    );
}
