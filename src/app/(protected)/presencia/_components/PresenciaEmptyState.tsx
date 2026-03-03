/**
 * Estado vazio do Presencia quando nenhuma conversa está selecionada.
 *
 * @module PresenciaEmptyState
 * @author agendaflow.com.br
 */

'use client';

import { Plus } from 'lucide-react';
import Image from 'next/image';

interface PresenciaEmptyStateProps {
    onSelectConversation: (conversationId: string) => void;
    onOpenNewConversation: () => void;
}

export function PresenciaEmptyState({ onOpenNewConversation }: PresenciaEmptyStateProps) {
    return (
        <div className="flex h-full flex-col items-center justify-center bg-muted/50">
            <div className="flex flex-col items-center max-w-md text-center p-8">
                <div className="mb-6 rounded-2xl bg-primary-gradient p-6">
                    <Image
                        src="/icon-logo-presencia-v1.0.png"
                        alt="Presencia"
                        width={40}
                        height={40}
                        className="h-10 w-10 object-contain"
                    />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-foreground">
                    Presencia
                </h3>
                <p className="mb-8 text-sm text-gray-500 leading-relaxed max-w-xs">
                    Selecione uma conversa na lista ou escolha um contato para abrir a conversa.
                </p>
                <button
                    type="button"
                    onClick={onOpenNewConversation}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary-gradient px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:opacity-90"
                >
                    <Plus className="h-4 w-4" />
                    Conversas
                </button>
            </div>
        </div>
    );
}
