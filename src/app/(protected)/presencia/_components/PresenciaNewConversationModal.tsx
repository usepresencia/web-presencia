/**
 * Modal para iniciar nova conversa selecionando um contato.
 *
 * @module PresenciaNewConversationModal
 * @author agendaflow.com.br
 */

'use client';

import { X } from 'lucide-react';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { professionalContactsApi } from '@/lib/api-client';
import type { ProfessionalContactDTO } from '@/lib/api-client';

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
            <div
                className="absolute inset-0 bg-black/50"
                onClick={onClose}
                aria-hidden
            />
            <div className="relative w-full max-w-md max-h-[85vh] flex flex-col rounded-xl border border-border-light bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <h2
                        id="modal-new-conversation-title"
                        className="text-lg font-semibold text-foreground"
                    >
                        Nova conversa
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto p-2">
                    {isLoading ? (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            Carregando contatos...
                        </div>
                    ) : sortedContacts.length === 0 ? (
                        <div className="py-8 text-center text-sm text-muted-foreground">
                            Nenhum contato encontrado.
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {sortedContacts.map((contact) => {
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
                                                    : 'cursor-not-allowed text-muted-foreground'
                                            }`}
                                            title={
                                                hasConversation
                                                    ? undefined
                                                    : 'Sem conversa ainda'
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
