/**
 * Container reutilizável para conteúdo de integração com suporte a loading/error states
 *
 * @module IntegrationContainer
 * @author agendaflow.com.br
 */

import type { ReactNode } from 'react';

interface IntegrationContainerProps {
    children: ReactNode;
    isLoading?: boolean;
    loadingMessage?: string;
}

export function IntegrationContainer({
    children,
    isLoading = false,
    loadingMessage = 'Carregando…',
}: IntegrationContainerProps) {
    if (isLoading) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 overflow-hidden rounded-xl border shadow-sm">
                <div className="flex flex-1 items-center justify-center p-8">
                    <p className="text-muted-foreground">{loadingMessage}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex min-h-0 flex-1 overflow-hidden rounded-xl border shadow-sm">
            {children}
        </div>
    );
}
