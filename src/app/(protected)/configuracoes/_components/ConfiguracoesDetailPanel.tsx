/**
 * Painel de detalhe da configuração: conteúdo da seção selecionada (WhatsApp, Calendário ou Notificações).
 *
 * @module ConfiguracoesDetailPanel
 * @author agendaflow.com.br
 */

'use client';

import type { ConfiguracoesSectionId } from './ConfiguracoesSidebar';
import { NotificacoesDetailPanel } from './NotificacoesDetailPanel';
import { WhatsAppIntegrationBody } from '../whatsapp/_components/WhatsAppIntegrationBody';
import { CalendarioIntegrationBody } from '../calendario/_components/CalendarioIntegrationBody';

interface ConfiguracoesDetailPanelProps {
    sectionId: ConfiguracoesSectionId | null;
}

export function ConfiguracoesDetailPanel({ sectionId }: ConfiguracoesDetailPanelProps) {
    if (!sectionId) {
        return (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="flex flex-1 items-center justify-center p-8">
                    <p className="text-muted-foreground">
                        Selecione uma integração na lista ao lado.
                    </p>
                </div>
            </div>
        );
    }

    if (sectionId === 'whatsapp') {
        return <WhatsAppIntegrationBody />;
    }

    if (sectionId === 'calendar') {
        return <CalendarioIntegrationBody />;
    }

    if (sectionId === 'notificacoes') {
        return (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto border border-l-0 border-primary/15 bg-card shadow-sm">
                <NotificacoesDetailPanel />
            </div>
        );
    }

    return null;
}
