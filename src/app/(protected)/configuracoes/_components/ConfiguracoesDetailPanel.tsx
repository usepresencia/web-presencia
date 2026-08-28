/**
 * Painel de detalhe da configuração: conteúdo da seção selecionada (WhatsApp, Calendário ou Notificações).
 *
 * @module ConfiguracoesDetailPanel
 * @author presencia.com.br
 */

'use client';

import { Mail } from 'lucide-react';
import { CalendarioIntegrationBody } from '../calendario/_components/CalendarioIntegrationBody';
import { WhatsAppIntegrationBody } from '../whatsapp/_components/WhatsAppIntegrationBody';
import type { ConfiguracoesSectionId } from './ConfiguracoesSidebar';
import { NotificacoesDetailPanel } from './NotificacoesDetailPanel';

interface ConfiguracoesDetailPanelProps {
    sectionId: ConfiguracoesSectionId | null;
}

export function ConfiguracoesDetailPanel({ sectionId }: ConfiguracoesDetailPanelProps) {
    if (!sectionId) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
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

    if (sectionId === 'email') {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                    <div className="bg-primary/15 flex h-14 w-14 items-center justify-center rounded-xl">
                        <Mail className="text-primary h-8 w-8" />
                    </div>
                    <p className="text-foreground text-lg font-semibold">
                        Integração de e-mail em breve
                    </p>
                    <p className="text-muted-foreground max-w-sm text-sm">
                        Estamos preparando o envio e recebimento de e-mail direto pelo Presencia.
                    </p>
                </div>
            </div>
        );
    }

    if (sectionId === 'notificacoes') {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-y-auto border border-l-0 shadow-sm">
                <NotificacoesDetailPanel />
            </div>
        );
    }

    return null;
}
