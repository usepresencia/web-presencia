/**
 * Estado vazio do Presencia quando nenhuma conversa está selecionada.
 *
 * @module PresenciaEmptyState
 * @author presencia.com.br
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
        <div className="bg-muted/50 flex h-full flex-col items-center justify-center">
            <div className="flex max-w-md flex-col items-center p-8 text-center">
                <div className="bg-primary-gradient mb-6 rounded-2xl p-6">
                    <Image
                        src="/image/icon-logo-presencia-white-v1.0.png"
                        alt="Presencia"
                        width={64}
                        height={64}
                        className="h-16 w-16 object-contain"
                    />
                </div>
                <h3 className="text-foreground mb-2 text-lg font-semibold">Presencia</h3>
                <p className="text-muted-foreground mb-8 max-w-xs text-sm leading-relaxed">
                    Selecione uma conversa na lista ou escolha um contato para abrir a conversa.
                </p>
                <button
                    type="button"
                    onClick={onOpenNewConversation}
                    className="bg-primary-gradient text-primary-foreground inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium shadow-sm transition-colors hover:opacity-90"
                >
                    <Plus className="h-4 w-4" />
                    Conversas
                </button>
            </div>
        </div>
    );
}
