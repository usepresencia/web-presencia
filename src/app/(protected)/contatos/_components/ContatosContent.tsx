/**
 * Conteúdo principal da página de contatos com filtros, lista e ações.
 *
 * @module ContatosContent
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalContactDTO, ProfessionalContactStage } from '@/lib/api-client';
import { handleError, showToast } from '@/lib/errors/handler';
import { Conflict as ConflictMessages, Contacts as ContactsMessages } from '@/lib/errors/messages';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { User, Trash2, Save, XCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import {
    ContactFormModal,
    contactToFormData,
    formDataToCreateBody,
    formDataToPatchBody,
    type ContactFormData,
    type ContactFormMode,
} from './ContactFormModal';
import { validateContactForm } from '../_schemas/contactForm';
import { ContactCard } from './ContactCard';
import { NewAppointmentModal } from './NewAppointmentModal';
import { ContatosFilters } from './ContatosFilters';
import { ContatosHeader } from './ContatosHeader';
import { ContatosSkeleton } from './ContatosSkeleton';
import { useProfessionalContacts } from '../_hooks/useProfessionalContacts';

const defaultFormData: ContactFormData = {
    name: '',
    email: '',
    phoneE164: '',
    tagsStr: '',
    stage: 'new',
    isBlocked: false,
};

export function ContatosContent() {
    const [search, setSearch] = useState('');
    const [stage, setStage] = useState<ProfessionalContactStage | ''>('');
    const [tag, setTag] = useState('');
    const [showContactModal, setShowContactModal] = useState(false);
    const [modalMode, setModalMode] = useState<ContactFormMode>('create');
    const [editingContact, setEditingContact] = useState<ProfessionalContactDTO | null>(null);
    const [formData, setFormData] = useState<ContactFormData>(defaultFormData);
    const [contactToDelete, setContactToDelete] =
        useState<ProfessionalContactDTO | null>(null);
    const [showSaveConfirm, setShowSaveConfirm] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [contactForAppointment, setContactForAppointment] =
        useState<ProfessionalContactDTO | null>(null);

    const queryClient = useQueryClient();
    const { contacts, isLoading, error, refetch, createContact, patchContact, deleteContact } =
        useProfessionalContacts({
            search: search.trim() || undefined,
            stage: stage || undefined,
            tag: tag.trim() || undefined,
            limit: 50,
        });

    const handleAddContact = useCallback(() => {
        setModalMode('create');
        setEditingContact(null);
        setFormData(defaultFormData);
        setShowContactModal(true);
    }, []);

    const handleEdit = useCallback((contact: ProfessionalContactDTO) => {
        setModalMode('edit');
        setEditingContact(contact);
        setFormData(contactToFormData(contact));
        setShowContactModal(true);
    }, []);

    const handleReactivate = useCallback((contact: ProfessionalContactDTO) => {
        setModalMode('reactivate');
        setEditingContact(contact);
        const data = contactToFormData(contact);
        data.stage = 'new'; 
        setFormData(data);
        setShowContactModal(true);
    }, []);

    const handleNewAppointment = useCallback((contact: ProfessionalContactDTO) => {
        setContactForAppointment(contact);
    }, []);

    const handleDeleteClick = useCallback((contact: ProfessionalContactDTO) => {
        setContactToDelete(contact);
    }, []);

    const handleDeleteConfirm = useCallback(async () => {
        if (!contactToDelete) return;
        try {
            await deleteContact.mutateAsync(contactToDelete.id);
            setContactToDelete(null);
            setShowContactModal(false);
            showToast({
                title: 'Contato excluído',
                message: ContactsMessages.deleteSuccess,
                variant: 'success',
            });
        } catch (err) {
            handleError(err, {
                toast: true,
                message: ContactsMessages.deleteError,
            });
        }
    }, [contactToDelete, deleteContact]);

    const handleCloseModal = useCallback(() => {
        setShowContactModal(false);
        setEditingContact(null);
    }, []);

    const handleRequestClose = useCallback(() => {
        setShowCancelConfirm(true);
    }, []);

    const handleCancelConfirm = useCallback(() => {
        handleCloseModal();
        setShowCancelConfirm(false);
    }, [handleCloseModal]);

    const performSave = useCallback(async () => {
        const isCreate = modalMode === 'create';
        const isReactivate = modalMode === 'reactivate';
        const isEdit = modalMode === 'edit';

        if (isCreate || isReactivate) {
            try {
                await createContact.mutateAsync(formDataToCreateBody(formData));
                handleCloseModal();
                showToast({
                    title: isReactivate ? 'Contato reativado' : 'Contato criado',
                    message: isReactivate
                        ? 'O contato foi reativado com sucesso.'
                        : 'O contato foi criado com sucesso.',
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

        if (isEdit && editingContact) {
            try {
                await patchContact.mutateAsync({
                    id: editingContact.id,
                    body: formDataToPatchBody(formData),
                });
                handleCloseModal();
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
    }, [
        modalMode,
        formData,
        editingContact,
        createContact,
        patchContact,
        handleCloseModal,
    ]);

    const handleSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            const isEdit = modalMode === 'edit';

            const validation = validateContactForm(formData);
            if (!validation.success) {
                showToast({
                    title: 'Atenção',
                    message: validation.message,
                    variant: 'warning',
                });
                return;
            }

            if (isEdit && !editingContact) return;

            setShowSaveConfirm(true);
        },
        [modalMode, formData, editingContact],
    );

    const saveConfirmTitle =
        modalMode === 'reactivate'
            ? 'Reativar contato?'
            : modalMode === 'edit'
              ? 'Salvar alterações?'
              : 'Criar contato?';
    const saveConfirmDescription =
        modalMode === 'reactivate'
            ? 'O contato será reativado e voltará à lista principal.'
            : modalMode === 'edit'
              ? 'As alterações do contato serão atualizadas.'
              : 'O novo contato será criado.';

    const handleSaveConfirm = useCallback(async () => {
        await performSave();
        setShowSaveConfirm(false);
    }, [performSave]);

    return (
        <div className="flex h-full flex-col bg-muted">
            <ContatosHeader onAddContact={handleAddContact} />

            <div className="flex-1 overflow-y-auto p-8">
                <ContatosFilters
                    search={search}
                    onSearchChange={setSearch}
                    stage={stage}
                    onStageChange={setStage}
                    tag={tag}
                    onTagChange={setTag}
                />

                {error ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <p className="text-destructive">{ContactsMessages.loadError}</p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="mt-2 text-sm text-accent hover:underline"
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : isLoading ? (
                    <ContatosSkeleton />
                ) : contacts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <User className="mb-4 h-12 w-12 text-muted-foreground" />
                        <p className="text-muted-foreground">
                            {search || stage || tag
                                ? 'Nenhum contato encontrado com esses filtros'
                                : 'Nenhum contato cadastrado'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {contacts.map(contact => (
                            <ContactCard
                                key={contact.id}
                                contact={contact}
                                onEdit={handleEdit}
                                onDelete={handleDeleteClick}
                                onReactivate={handleReactivate}
                                onNewAppointment={handleNewAppointment}
                            />
                        ))}
                    </div>
                )}
            </div>

            <ContactFormModal
                open={showContactModal}
                mode={modalMode}
                contact={editingContact}
                formData={formData}
                onFormDataChange={data => setFormData(prev => ({ ...prev, ...data }))}
                onSubmit={handleSubmit}
                onClose={handleRequestClose}
                isSubmitting={createContact.isPending || patchContact.isPending}
            />

            <ConfirmationDialog
                open={!!contactToDelete}
                onOpenChange={open => !open && setContactToDelete(null)}
                title="Excluir contato?"
                description="Este contato será excluído. Esta ação não pode ser desfeita."
                confirmLabel="Excluir"
                cancelLabel="Cancelar"
                onConfirm={handleDeleteConfirm}
                variant="destructive"
                icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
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

            {contactForAppointment && (
                <NewAppointmentModal
                    open={!!contactForAppointment}
                    onOpenChange={open => !open && setContactForAppointment(null)}
                    contact={contactForAppointment}
                    onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ['professional', 'appointments'] });
                    }}
                />
            )}
        </div>
    );
}
