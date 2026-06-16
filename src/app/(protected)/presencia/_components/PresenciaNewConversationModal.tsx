/**
 * Modal para iniciar nova conversa selecionando um contato.
 *
 * @module PresenciaNewConversationModal
 * @author presencia.com.br
 */

'use client';

import { listContactsAction } from '@/actions/contacts';
import { startConversationByContactAction } from '@/actions/conversations';
import type { ProfessionalContactDTO } from '@/api/contacts';
import { handleError } from '@/lib/errors/handler';
import { useQuery } from '@tanstack/react-query';
import { Loader2, X } from 'lucide-react';
import { useMemo, useState } from 'react';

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
    const [loadingContactId, setLoadingContactId] = useState<string | null>(null);

    const { data: contacts = [], isLoading } = useQuery({
        queryKey: ['professional', 'contacts', 'presencia-modal'],
        queryFn: () => listContactsAction({ limit: 100 }),
        enabled: open,
    });

    const sortedContacts = useMemo(() => {
        return [...contacts].sort((a, b) =>
            getDisplayName(a).localeCompare(getDisplayName(b), 'pt-BR', { sensitivity: 'base' }),
        );
    }, [contacts]);

    const handleSelectContact = async (contact: ProfessionalContactDTO) => {
        if (loadingContactId) return;

        if (contact.conversationId) {
            onSelectConversation(contact.conversationId);
            onClose();
            return;
        }

        setLoadingContactId(contact.id);
        try {
            const { conversationId } = await startConversationByContactAction(contact.id);
            onSelectConversation(conversationId);
            onClose();
        } catch (err) {
            handleError(err, { toast: true });
        } finally {
            setLoadingContactId(null);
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
            <div className="border-border-light bg-card relative flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border shadow-xl">
                <div className="border-border-light flex items-center justify-between border-b px-4 py-3">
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
                                const isCreating = loadingContactId === contact.id;
                                const displayName = getDisplayName(contact);
                                return (
                                    <li key={contact.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelectContact(contact)}
                                            disabled={!!loadingContactId}
                                            className="text-foreground hover:bg-muted w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors disabled:opacity-60"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="block truncate font-medium">
                                                    {displayName}
                                                </span>
                                                {isCreating && (
                                                    <Loader2 className="text-muted-foreground h-4 w-4 shrink-0 animate-spin" />
                                                )}
                                            </div>
                                            {contact.phoneE164 && (
                                                <span className="text-muted-foreground block truncate text-xs">
                                                    {contact.phoneE164}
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
