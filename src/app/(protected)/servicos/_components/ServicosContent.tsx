/**
 * Conteúdo principal da página de serviços com CRUD e filtros.
 *
 * @module ServicosContent
 * @author agendaflow.com.br
 */

'use client';

import { createServiceAction, deleteServiceAction, updateServiceAction } from '@/actions/services';
import type { ProfessionalServiceDTO } from '@/api/services';
import { validateServiceForm } from '@/lib/config/schema/service';
import { handleError, showToast } from '@/lib/errors/handler';
import { Services as ServicesMessages } from '@/lib/errors/messages';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { CircleAlert, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useServices } from '../_hooks/useServices';
import { deleteCloudinaryImage, uploadImage } from '../_utils/cloudinary';
import { ServiceFormModal, type ServiceFormData } from './ServiceFormModal';
import { ServicesGrid } from './ServicesGrid';
import { ServicosFilters } from './ServicosFilters';
import { ServicosHeader } from './ServicosHeader';

const defaultFormData: ServiceFormData = {
    name: '',
    description: '',
    durationMinutes: 60,
    price: 0,
    imageUrl: '',
    isActive: true,
    pendingImageFile: null,
};

type StatusFilter = 'all' | 'active' | 'inactive';

export function ServicosContent() {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState<ProfessionalServiceDTO | null>(null);
    const [formData, setFormData] = useState<ServiceFormData>(defaultFormData);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [confirmDeactivateId, setConfirmDeactivateId] = useState<string | null>(null);

    // Busca inativos sempre que o filtro não for apenas 'active'
    const includeInactive = statusFilter !== 'active';
    const { services: allServices, loading, loadServices } = useServices(includeInactive);

    // Filtragem local por status e busca
    const services = allServices.filter(s => {
        if (statusFilter === 'active' && !s.isActive) return false;
        if (statusFilter === 'inactive' && s.isActive) return false;
        return true;
    });

    const handleOpenModal = (service?: ProfessionalServiceDTO) => {
        if (service) {
            setEditingService(service);
            setFormData({
                name: service.name,
                description: service.description ?? '',
                durationMinutes: service.durationMinutes,
                price: service.price,
                imageUrl: service.imageUrl ?? '',
                isActive: service.isActive,
                pendingImageFile: null,
            });
        } else {
            setEditingService(null);
            setFormData(defaultFormData);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingService(null);
        setFormData(defaultFormData);
    };

    const handleFormDataChange = (data: Partial<ServiceFormData>) => {
        setFormData(prev => ({ ...prev, ...data }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validation = validateServiceForm({
            name: formData.name,
            description: formData.description,
            durationMinutes: formData.durationMinutes,
            price: formData.price,
            imageUrl: formData.imageUrl,
            isActive: formData.isActive,
        });
        if (!validation.success) {
            showToast({
                title: 'Atenção',
                message: validation.message,
                variant: 'warning',
            });
            return;
        }

        try {
            let imageUrl: string | null = formData.imageUrl.trim() || null;

            if (formData.pendingImageFile) {
                const url = await uploadImage(formData.pendingImageFile, {
                    folder: 'agendaflow/services',
                });
                imageUrl = url;
                if (editingService?.imageUrl) {
                    await deleteCloudinaryImage(editingService.imageUrl);
                }
            }
            if (!imageUrl && editingService?.imageUrl) {
                await deleteCloudinaryImage(editingService.imageUrl);
            }

            const payload = {
                name: formData.name.trim(),
                description: formData.description.trim() || null,
                durationMinutes: Math.floor(Number(formData.durationMinutes)),
                price: Number(formData.price),
                imageUrl,
            };

            if (editingService) {
                await updateServiceAction(editingService.id, {
                    ...payload,
                    isActive: formData.isActive,
                });
            } else {
                await createServiceAction(payload);
            }
            await loadServices();
            handleCloseModal();
        } catch (error) {
            handleError(error, { toast: true, message: 'Erro ao salvar serviço' });
        }
    };

    const handleToggleActive = async (service: ProfessionalServiceDTO) => {
        try {
            await updateServiceAction(service.id, {
                isActive: !service.isActive,
            });
            await loadServices();
        } catch (error) {
            handleError(error, {
                toast: true,
                message: 'Erro ao alterar status do serviço',
            });
        }
    };

    const handleDeleteClick = (id: string) => {
        setConfirmDeleteId(id);
    };

    const handleDeleteConfirm = async () => {
        const id = confirmDeleteId;
        if (!id) return;
        setConfirmDeleteId(null);
        const service = services.find(s => s.id === id);
        try {
            await deleteServiceAction(id);
            if (service?.imageUrl) {
                await deleteCloudinaryImage(service.imageUrl);
            }
            await loadServices();
        } catch (err) {
            const error = err as Error & { status?: number };
            handleError(error, { toast: true, message: ServicesMessages.deleteError });
            if (error.status === 409) {
                setConfirmDeactivateId(id);
            }
        }
    };

    const handleDeactivateConfirm = async () => {
        const id = confirmDeactivateId;
        if (!id) return;
        setConfirmDeactivateId(null);
        try {
            await updateServiceAction(id, { isActive: false });
            await loadServices();
        } catch (e) {
            handleError(e, {
                toast: true,
                message: ServicesMessages.deactivateError,
            });
        }
    };

    return (
        <div className="bg-muted flex h-full flex-col">
            <ServicosHeader onAddService={() => handleOpenModal()} />

            <div className="flex-1 overflow-y-auto p-8">
                <div className="mx-auto max-w-7xl space-y-6">
                    <ServicosFilters
                        searchQuery={searchQuery}
                        onSearchQueryChange={setSearchQuery}
                        statusFilter={statusFilter}
                        onStatusFilterChange={setStatusFilter}
                    />

                    <ServicesGrid
                        services={services}
                        loading={loading}
                        searchQuery={searchQuery}
                        onEdit={handleOpenModal}
                        onToggleActive={handleToggleActive}
                        onDelete={handleDeleteClick}
                    />
                </div>
            </div>

            <ServiceFormModal
                open={showModal}
                editingService={editingService}
                formData={formData}
                onFormDataChange={handleFormDataChange}
                onSubmit={handleSubmit}
                onClose={handleCloseModal}
                onDeleteImage={deleteCloudinaryImage}
            />

            <ConfirmationDialog
                open={!!confirmDeleteId}
                onOpenChange={open => !open && setConfirmDeleteId(null)}
                title="Excluir serviço?"
                description="Tem certeza que deseja excluir este serviço?"
                confirmLabel="Excluir"
                cancelLabel="Cancelar"
                onConfirm={handleDeleteConfirm}
                variant="destructive"
                icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
            />

            <ConfirmationDialog
                open={!!confirmDeactivateId}
                onOpenChange={open => !open && setConfirmDeactivateId(null)}
                title="Desativar serviço?"
                description="Não é possível excluir este serviço pois está em uso. Desativar serviço em vez disso?"
                confirmLabel="Desativar"
                cancelLabel="Cancelar"
                onConfirm={handleDeactivateConfirm}
                variant="default"
                icon={<CircleAlert className="opacity-80" size={16} strokeWidth={2} />}
            />
        </div>
    );
}
