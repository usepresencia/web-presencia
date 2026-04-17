/**
 * Modal para iniciar nova conversa: seleciona contato e, se não houver conversa existente,
 * seleciona um template WhatsApp para abrir a conversa via sandbox.
 *
 * @module PresenciaNewConversationModal
 * @author agendaflow.com.br
 */

'use client';

import type { ProfessionalContactDTO } from '@/lib/api-client';
import { professionalContactsApi } from '@/lib/api-client';
import { conversationApi } from '@/lib/api-client/conversation';
import type { WhatsAppTemplate } from '@/lib/api-client/whatsapp';
import { whatsappApi } from '@/lib/api-client/whatsapp';
import { handleError } from '@/lib/errors/handler';
import { useAuth } from '@/lib/providers/AuthProvider';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Loader2, Send, X } from 'lucide-react';
import { useMemo, useState } from 'react';

type Step = 'contact' | 'template';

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
    const { currentTenantId } = useAuth();
    const [step, setStep] = useState<Step>('contact');
    const [selectedContact, setSelectedContact] = useState<ProfessionalContactDTO | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);

    const { data: contacts = [], isLoading: isLoadingContacts } = useQuery({
        queryKey: ['professional', 'contacts', 'presencia-modal'],
        queryFn: () => professionalContactsApi.list({ limit: 100 }),
        enabled: open,
    });

    const { data: templates = [], isLoading: isLoadingTemplates } = useQuery({
        queryKey: ['whatsapp', 'templates', 'presencia-modal'],
        queryFn: () => whatsappApi.getWhatsAppTemplates(),
        enabled: open && step === 'template',
    });

    const sortedContacts = useMemo(
        () =>
            [...contacts].sort((a, b) =>
                getDisplayName(a).localeCompare(getDisplayName(b), 'pt-BR', {
                    sensitivity: 'base',
                }),
            ),
        [contacts],
    );

    const startConversation = useMutation({
        mutationFn: ({ templateId }: { templateId: string }) => {
            if (!currentTenantId || !selectedContact) {
                throw new Error('Tenant ou contato não selecionado.');
            }
            return conversationApi.startSandboxConversation(currentTenantId, {
                contact_id: selectedContact.id,
                template_id: templateId,
            });
        },
        onSuccess: data => {
            onSelectConversation(data.id);
            handleClose();
        },
        onError: err => handleError(err, { toast: true }),
    });

    const handleClose = () => {
        setStep('contact');
        setSelectedContact(null);
        setSelectedTemplate(null);
        onClose();
    };

    const handleSelectContact = (contact: ProfessionalContactDTO) => {
        if (contact.conversationId) {
            onSelectConversation(contact.conversationId);
            handleClose();
            return;
        }
        setSelectedContact(contact);
        setStep('template');
    };

    const handleBack = () => {
        setStep('contact');
        setSelectedContact(null);
        setSelectedTemplate(null);
    };

    const handleSend = () => {
        if (!selectedTemplate) return;
        startConversation.mutate({ templateId: selectedTemplate.id });
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-new-conversation-title"
        >
            <div className="absolute inset-0 bg-black/50" onClick={handleClose} aria-hidden />
            <div className="border-border-light relative flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border bg-white shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                        {step === 'template' && (
                            <button
                                type="button"
                                onClick={handleBack}
                                className="text-muted-foreground hover:text-foreground rounded-lg p-1 transition-colors"
                                aria-label="Voltar"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </button>
                        )}
                        <h2
                            id="modal-new-conversation-title"
                            className="text-foreground text-lg font-semibold"
                        >
                            {step === 'contact' ? 'Nova conversa' : 'Selecionar template'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg p-1.5 transition-colors"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Step: contato */}
                {step === 'contact' && (
                    <div className="min-h-0 flex-1 overflow-y-auto p-2">
                        {isLoadingContacts ? (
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
                                    const displayName = getDisplayName(contact);
                                    const hasConversation = !!contact.conversationId;
                                    return (
                                        <li key={contact.id}>
                                            <button
                                                type="button"
                                                onClick={() => handleSelectContact(contact)}
                                                className="text-foreground hover:bg-muted w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors"
                                            >
                                                <span className="block truncate font-medium">
                                                    {displayName}
                                                </span>
                                                {!hasConversation && (
                                                    <span className="text-muted-foreground block truncate text-xs">
                                                        Enviar template para iniciar
                                                    </span>
                                                )}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                )}

                {/* Step: template */}
                {step === 'template' && (
                    <div className="flex flex-col gap-4 p-4">
                        {selectedContact && (
                            <p className="text-muted-foreground text-sm">
                                Iniciando conversa com{' '}
                                <span className="text-foreground font-medium">
                                    {getDisplayName(selectedContact)}
                                </span>
                            </p>
                        )}

                        {isLoadingTemplates ? (
                            <div className="text-muted-foreground flex items-center gap-2 py-4 text-sm">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Carregando templates...
                            </div>
                        ) : (
                            <DropdownMenu
                                triggerSize="default"
                                triggerClassName="w-full rounded-xl border border-border/30 bg-transparent px-4 py-2.5 text-sm text-primary ring-0 hover:bg-primary/30 hover:text-primary"
                                options={templates.map(t => ({
                                    label: t.name,
                                    Icon: <FileText className="text-primary h-4 w-4" />,
                                    onClick: () => setSelectedTemplate(t),
                                }))}
                            >
                                <span className="flex items-center gap-2">
                                    <FileText className="text-muted-foreground h-5 w-5 shrink-0" />
                                    <span className="truncate">
                                        {selectedTemplate
                                            ? selectedTemplate.name
                                            : 'Selecionar template...'}
                                    </span>
                                </span>
                            </DropdownMenu>
                        )}

                        {selectedTemplate?.bodyText && (
                            <p className="text-muted-foreground bg-muted rounded-lg px-3 py-2 text-xs leading-relaxed">
                                {selectedTemplate.bodyText}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={!selectedTemplate || startConversation.isPending}
                            className="bg-primary-gradient text-primary-foreground flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {startConversation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                            Enviar template
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
