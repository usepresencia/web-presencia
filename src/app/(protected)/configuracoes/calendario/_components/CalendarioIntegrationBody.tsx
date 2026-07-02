/**
 * Corpo da integração de calendário (sem header): apenas painel de detalhe.
 * Para ser usado dentro do container direito de /configuracoes.
 *
 * @module CalendarioIntegrationBody
 * @author presencia.com.br
 */
'use client';

import { getCalendarAuthUrlAction } from '@/actions/calendar-integration';
import { handleError } from '@/lib/errors/handler';
import { useState } from 'react';
import { useCalendarioConnections } from '../_hooks/useCalendarioConnections';
import { CalendarioDetailPanel } from './CalendarioDetailPanel';
import { EmailIntegrationSection } from './EmailIntegrationSection';

export function CalendarioIntegrationBody() {
    const { connections, selectedConnection, loading, loadError, loadInitial } =
        useCalendarioConnections();
    const [connecting, setConnecting] = useState(false);

    const onAddConnection = async (provider: 'google' | 'outlook') => {
        setConnecting(true);
        try {
            const authUrl = await getCalendarAuthUrlAction(provider);
            window.location.href = authUrl;
        } catch (err) {
            handleError(err, { toast: true, message: 'Não foi possível obter o link de conexão.' });
            setConnecting(false);
        }
    };

    if (loading && connections.length === 0) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
                <div className="flex flex-1 items-center justify-center p-8">
                    <p className="text-muted-foreground">Carregando…</p>
                </div>
            </div>
        );
    }

    if (loadError && connections.length === 0) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <p className="text-muted-foreground text-center">{loadError}</p>
                    <button
                        type="button"
                        onClick={() => loadInitial()}
                        className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                    >
                        Tentar novamente
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-y-auto border border-l-0 shadow-sm">
            <CalendarioDetailPanel
                connections={connections}
                selectedConnection={selectedConnection}
                onAddConnection={onAddConnection}
                isConnecting={connecting}
            />
            <div className="px-6 pb-6">
                <EmailIntegrationSection />
            </div>
        </div>
    );
}
