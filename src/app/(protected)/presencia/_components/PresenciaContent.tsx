/**
 * Conteúdo principal do Presencia com sidebar, chat e modal de nova conversa.
 *
 * @module PresenciaContent
 * @author presencia.com.br
 */

'use client';

import { createContactAction, listContactsAction, patchContactAction } from '@/actions/contacts';
import type { ProfessionalContactDTO, ProfessionalContactPatchBody } from '@/api/contacts';
import {
    ContactFormModal,
    contactToFormData,
    formDataToCreateBody,
    formDataToPatchBody,
    type ContactFormData,
    type ContactFormMode,
} from '@/app/(protected)/contatos/_components/ContactFormModal';
import { NewAppointmentModal } from '@/app/(protected)/contatos/_components/NewAppointmentModal';
import { validateContactForm } from '@/lib/config/schema/contact';
import { handleError, showToast } from '@/lib/errors/handler';
import { Conflict as ConflictMessages, Contacts as ContactsMessages } from '@/lib/errors/messages';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, UserMinus, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePresenciaWebSocket } from '../_hooks/usePresenciaWebSocket';
import { ChatWindow } from './ChatWindow';
import { PresenciaEmptyState } from './PresenciaEmptyState';
import { PresenciaNewConversationModal } from './PresenciaNewConversationModal';
import { PresenciaSidebar } from './PresenciaSidebar';

const defaultFormData: ContactFormData = {
    name: '',
    email: '',
    phoneE164: '',
    tagsStr: '',
    stage: 'new',
    isBlocked: false,
};

interface PresenciaContentProps {
    conversationId?: string | null;
}

export function PresenciaContent({ conversationId: conversationIdProp }: PresenciaContentProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    usePresenciaWebSocket(true);
    const conversationId = conversationIdProp ?? null;
    const [newConversationModalOpen, setNewConversationModalOpen] = useState(false);
    const [contactForAppointment, setContactForAppointment] =
        useState<ProfessionalContactDTO | null>(null);
    const [showContactModal, setShowContactModal] = useState(false);
    const [modalMode, setModalMode] = useState<ContactFormMode>('edit');
    const [editingContact, setEditingContact] = useState<ProfessionalContactDTO | null>(null);
    const [formData, setFormData] = useState<ContactFormData>(defaultFormData);
    const [showSaveConfirm, setShowSaveConfirm] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [contactToInactivate, setContactToInactivate] = useState<ProfessionalContactDTO | null>(
        null,
    );

    const { data: contactsList = [] } = useQuery({
        queryKey: ['professional', 'contacts', 'for-presencia'],
        queryFn: () => listContactsAction({ limit: 200 }),
    });

    const resolvedContact = useMemo(() => {
        if (!conversationId) return null;
        return contactsList.find(c => c.conversationId === conversationId) ?? null;
    }, [contactsList, conversationId]);

    /** Nome do contato vinculado, indexado por conversationId — usado pela sidebar. */
    const contactNamesByConversationId = useMemo(() => {
        const map = new Map<string, string>();
        for (const contact of contactsList) {
            if (contact.conversationId && contact.name) {
                map.set(contact.conversationId, contact.name);
            }
        }
        return map;
    }, [contactsList]);

    const patchContact = useMutation({
        mutationFn: ({ id, body }: { id: string; body: ProfessionalContactPatchBody }) =>
            patchContactAction(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    const createContact = useMutation({
        mutationFn: (body: Parameters<typeof createContactAction>[0]) => createContactAction(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    useEffect(() => {
        if (!conversationId) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                router.push('/presencia');
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [conversationId, router]);

    const handleSelectConversation = (id: string) => {
        router.push(`/presencia/${id}`);
        setNewConversationModalOpen(false);
    };

    const handleOpenAppointment = useCallback(() => {
        if (resolvedContact) setContactForAppointment(resolvedContact);
    }, [resolvedContact]);

    const handleOpenEditContact = useCallback(() => {
        if (resolvedContact) {
            setModalMode('edit');
            setEditingContact(resolvedContact);
            setFormData(contactToFormData(resolvedContact));
            setShowContactModal(true);
        }
    }, [resolvedContact]);

    const handleOpenLinkContact = useCallback((payload: { name: string; phoneE164: string }) => {
        setModalMode('create');
        setEditingContact(null);
        setFormData({
            ...defaultFormData,
            name: payload.name.trim(),
            phoneE164: payload.phoneE164.trim(),
        });
        setShowContactModal(true);
    }, []);

    const handleInactivateContact = useCallback(() => {
        if (resolvedContact) setContactToInactivate(resolvedContact);
    }, [resolvedContact]);

    const handleInactivateConfirm = useCallback(async () => {
        if (!contactToInactivate) return;
        try {
            await patchContact.mutateAsync({
                id: contactToInactivate.id,
                body: { stage: 'inactive' },
            });
            setContactToInactivate(null);
            setShowContactModal(false);
            showToast({
                title: 'Contato inativado',
                message: ContactsMessages.inactivateSuccess,
                variant: 'success',
            });
        } catch (err) {
            handleError(err, {
                toast: true,
                message: ContactsMessages.inactivateError,
            });
        }
    }, [contactToInactivate, patchContact]);

    const handleReactivateContact = useCallback(() => {
        if (resolvedContact) {
            setModalMode('reactivate');
            setEditingContact(resolvedContact);
            const data = contactToFormData(resolvedContact);
            data.stage = 'new';
            setFormData(data);
            setShowContactModal(true);
        }
    }, [resolvedContact]);

    const handleCloseContactModal = useCallback(() => {
        setShowContactModal(false);
        setEditingContact(null);
    }, []);

    const handleRequestCloseContact = useCallback(() => {
        setShowCancelConfirm(true);
    }, []);

    const handleCancelConfirm = useCallback(() => {
        handleCloseContactModal();
        setShowCancelConfirm(false);
    }, [handleCloseContactModal]);

    const performSave = useCallback(async () => {
        const isReactivate = modalMode === 'reactivate';
        const isEdit = modalMode === 'edit';
        const isCreate = modalMode === 'create';

        if (isCreate) {
            try {
                await createContact.mutateAsync(formDataToCreateBody(formData));
                handleCloseContactModal();
                setShowSaveConfirm(false);
                showToast({
                    title: 'Contato cadastrado',
                    message: 'O contato foi vinculado à conversa com sucesso.',
                    variant: 'success',
                });
            } catch (err) {
                const status = (err as Error & { status?: number })?.status;
                const message = (err as Error)?.message ?? '';
                if (
                    status === 409 ||
                    message.includes('409') ||
                    message.toLowerCase().includes('já existe')
                ) {
                    showToast({
                        title: 'Telefone já cadastrado',
                        message: ConflictMessages.phoneAlreadyExists,
                        variant: 'error',
                    });
                    return;
                }
                handleError(err, { toast: true });
            }
            return;
        }

        if (isReactivate && editingContact) {
            try {
                await patchContact.mutateAsync({
                    id: editingContact.id,
                    body: { stage: 'new' },
                });
                handleCloseContactModal();
                showToast({
                    title: 'Contato reativado',
                    message: 'O contato foi reativado com sucesso.',
                    variant: 'success',
                });
            } catch (err) {
                handleError(err, { toast: true });
            }
            return;
        }
        if (isEdit && editingContact) {
            try {
                await patchContact.mutateAsync({
                    id: editingContact.id,
                    body: formDataToPatchBody(formData),
                });
                handleCloseContactModal();
                showToast({
                    title: 'Contato atualizado',
                    message: ContactsMessages.updateSuccess,
                    variant: 'success',
                });
            } catch (err) {
                handleError(err, {
                    toast: true,
                    message: ContactsMessages.updateError,
                });
            }
        }
    }, [modalMode, editingContact, formData, patchContact, createContact, handleCloseContactModal]);

    const handleContactSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            const isEdit = modalMode === 'edit';
            const isReactivate = modalMode === 'reactivate';
            const isCreate = modalMode === 'create';
            if (isEdit || isCreate) {
                const validation = validateContactForm(formData);
                if (!validation.success) {
                    showToast({
                        title: 'Atenção',
                        message: validation.message,
                        variant: 'warning',
                    });
                    return;
                }
            }
            if ((isEdit || isReactivate) && editingContact) setShowSaveConfirm(true);
            if (isCreate) setShowSaveConfirm(true);
        },
        [formData, modalMode, editingContact],
    );

    const handleSaveConfirm = useCallback(async () => {
        await performSave();
        setShowSaveConfirm(false);
    }, [performSave]);

    const saveConfirmTitle =
        modalMode === 'create'
            ? 'Cadastrar contato?'
            : modalMode === 'reactivate'
              ? 'Reativar contato?'
              : 'Salvar alterações?';
    const saveConfirmDescription =
        modalMode === 'create'
            ? 'O contato será cadastrado na lista e vinculado a esta conversa.'
            : modalMode === 'reactivate'
              ? 'O contato será reativado e voltará à lista principal.'
              : 'As alterações do contato serão atualizadas.';

    return (
        <div className="h-full p-4">
            <div className="border-primary/15 bg-card flex h-full overflow-hidden rounded-xl border shadow-sm">
                <PresenciaSidebar
                    selectedId={conversationId}
                    onSelect={handleSelectConversation}
                    onOpenNewConversation={() => setNewConversationModalOpen(true)}
                    contactNames={contactNamesByConversationId}
                />
                <div className="bg-background flex min-h-0 flex-1 flex-col">
                    {conversationId ? (
                        <ChatWindow
                            conversationId={conversationId}
                            resolvedContact={resolvedContact ?? undefined}
                            onNewAppointment={handleOpenAppointment}
                            onEditContact={handleOpenEditContact}
                            onInactivateContact={handleInactivateContact}
                            onReactivateContact={handleReactivateContact}
                            onLinkContact={handleOpenLinkContact}
                            onConversationDeleted={() => router.push('/presencia')}
                        />
                    ) : (
                        <PresenciaEmptyState
                            onSelectConversation={handleSelectConversation}
                            onOpenNewConversation={() => setNewConversationModalOpen(true)}
                        />
                    )}
                </div>
            </div>

            <PresenciaNewConversationModal
                open={newConversationModalOpen}
                onClose={() => setNewConversationModalOpen(false)}
                onSelectConversation={handleSelectConversation}
            />

            <ContactFormModal
                open={showContactModal}
                mode={modalMode}
                contact={editingContact}
                formData={formData}
                onFormDataChange={data => setFormData(prev => ({ ...prev, ...data }))}
                onSubmit={handleContactSubmit}
                onClose={handleRequestCloseContact}
                isSubmitting={patchContact.isPending || createContact.isPending}
            />

            <ConfirmationDialog
                open={showSaveConfirm}
                onOpenChange={open => !open && setShowSaveConfirm(false)}
                title={saveConfirmTitle}
                description={saveConfirmDescription}
                confirmLabel="Salvar"
                cancelLabel="Cancelar"
                onConfirm={handleSaveConfirm}
                variant="default"
                icon={<Save className="opacity-80" size={16} strokeWidth={2} />}
            />

            <ConfirmationDialog
                open={showCancelConfirm}
                onOpenChange={open => !open && setShowCancelConfirm(false)}
                title="Descartar alterações?"
                description="As alterações não salvas serão perdidas. Deseja realmente fechar?"
                confirmLabel="Descartar"
                cancelLabel="Continuar editando"
                onConfirm={handleCancelConfirm}
                variant="destructive"
                icon={<XCircle className="opacity-80" size={16} strokeWidth={2} />}
            />

            <ConfirmationDialog
                open={!!contactToInactivate}
                onOpenChange={open => !open && setContactToInactivate(null)}
                title="Inativar contato?"
                description="Este contato deixará de aparecer na lista principal e ficará disponível no filtro Inativo."
                confirmLabel="Inativar"
                cancelLabel="Cancelar"
                onConfirm={handleInactivateConfirm}
                variant="default"
                icon={<UserMinus className="opacity-80" size={16} strokeWidth={2} />}
            />

            {contactForAppointment && (
                <NewAppointmentModal
                    open={!!contactForAppointment}
                    onOpenChange={open => !open && setContactForAppointment(null)}
                    contact={contactForAppointment}
                    onSuccess={() => {
                        queryClient.invalidateQueries({
                            queryKey: ['professional', 'appointments'],
                        });
                    }}
                />
            )}
        </div>
    );
}
