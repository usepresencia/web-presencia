/**
 * Corpo da integração Google Calendar (sem header): apenas painel de detalhe.
 * Para ser usado dentro do container direito de /configuracoes.
 *
 * @module CalendarioIntegrationBody
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { googleCalendarApi } from '@/lib/api-client';
import { handleError } from '@/lib/errors/handler';
import { useCalendarioConnections } from '../_hooks/useCalendarioConnections';
import { CalendarioDetailPanel } from './CalendarioDetailPanel';

export function CalendarioIntegrationBody() {
    const {
        connections,
        selectedConnection,
        loading,
        loadError,
        loadInitial,
    } = useCalendarioConnections();
    const [connecting, setConnecting] = useState(false);

    const onAddConnection = async () => {
        setConnecting(true);
        try {
            const authUrl = await googleCalendarApi.getAuthUrl();
            window.location.href = authUrl;
        } catch (err) {
            handleError(err, { toast: true, message: 'Não foi possível obter o link de conexão.' });
            setConnecting(false);
        }
    };

    if (loading && connections.length === 0) {
        return (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="flex flex-1 items-center justify-center p-8">
                    <p className="text-muted-foreground">Carregando…</p>
                </div>
            </div>
        );
    }

    if (loadError && connections.length === 0) {
        return (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <p className="text-center text-muted-foreground">{loadError}</p>
                    <button
                        type="button"
                        onClick={() => loadInitial()}
                        className="rounded-lg bg-primary-gradient px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                    >
                        Tentar novamente
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 border-primary/15 bg-card shadow-sm">
            <CalendarioDetailPanel
                connections={connections}
                selectedConnection={selectedConnection}
                onAddConnection={onAddConnection}
                isConnecting={connecting}
            />
        </div>
    );
}
