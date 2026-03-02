/**
 * Modal para iniciar nova conversa selecionando um contato.
 *
 * @module PresenciaNewConversationModal
 * @author agendaflow.com.br
 */

'use client';

import type { ProfessionalContactDTO } from '@/lib/api-client';
import { professionalContactsApi } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useMemo } from 'react';

function getDisplayName(c: ProfessionalContactDTO): string {
    return c.name || c.phoneE164 || c.email || 'Sem nome';
}

interface PresenciaNewConversationModalProps {
    open: boolean;
    onClose: () => void;
    onSelectConversation: (conversationId: string) => void;
}

export function PresenciaNewConversationModal({
    open,
    onClose,
    onSelectConversation,
}: PresenciaNewConversationModalProps) {
    const { data: contacts = [], isLoading } = useQuery({
        queryKey: ['professional', 'contacts', 'presencia-modal'],
        queryFn: () => professionalContactsApi.list({ limit: 100 }),
        enabled: open,
    });

    const sortedContacts = useMemo(() => {
        return [...contacts].sort((a, b) =>
            getDisplayName(a).localeCompare(getDisplayName(b), 'pt-BR', { sensitivity: 'base' }),
        );
    }, [contacts]);

    const handleSelectContact = (conversationId: string | null) => {
        if (conversationId) {
            onSelectConversation(conversationId);
            onClose();
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-new-conversation-title"
        >
            <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
            <div className="border-border-light relative flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <h2
                        id="modal-new-conversation-title"
                        className="text-foreground text-lg font-semibold"
                    >
                        Nova conversa
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg p-1.5 transition-colors"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto p-2">
                    {isLoading ? (
                        <div className="text-muted-foreground py-8 text-center text-sm">
                            Carregando contatos...
                        </div>
                    ) : sortedContacts.length === 0 ? (
                        <div className="text-muted-foreground py-8 text-center text-sm">
                            Nenhum contato encontrado.
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {sortedContacts.map(contact => {
                                const hasConversation = !!contact.conversationId;
                                const displayName = getDisplayName(contact);
                                return (
                                    <li key={contact.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectContact(contact.conversationId)
                                            }
                                            disabled={!hasConversation}
                                            className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                                                hasConversation
                                                    ? 'text-foreground hover:bg-muted'
                                                    : 'text-muted-foreground cursor-not-allowed'
                                            }`}
                                            title={
                                                hasConversation ? undefined : 'Sem conversa ainda'
                                            }
                                        >
                                            <span className="block truncate font-medium">
                                                {displayName}
                                            </span>
                                            {!hasConversation && (
                                                <span className="block truncate text-xs text-gray-400">
                                                    Sem conversa
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
