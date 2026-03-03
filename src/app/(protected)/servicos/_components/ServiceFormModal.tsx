/**
 * Modal de formulário para criar ou editar serviço profissional.
 *
 * @module ServiceFormModal
 * @author agendaflow.com.br
 */

'use client';

import { ImageUpload } from './ImageUpload';
import type { ProfessionalServiceDTO } from '@/lib/api-client';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { X } from 'lucide-react';

export interface ServiceFormData {
    name: string;
    description: string;
    durationMinutes: number;
    price: number;
    imageUrl: string;
    isActive: boolean;
    /** Arquivo selecionado pendente de upload (upload só ao confirmar). */
    pendingImageFile?: File | null;
}

interface ServiceFormModalProps {
    open: boolean;
    editingService: ProfessionalServiceDTO | null;
    formData: ServiceFormData;
    onFormDataChange: (data: Partial<ServiceFormData>) => void;
    onSubmit: (e: React.FormEvent) => void;
    onClose: () => void;
    /** Chamado ao remover imagem no formulário (ex.: deletar no Cloudinary). */
    onDeleteImage?: (url: string) => void | Promise<void>;
}

export function ServiceFormModal({
    open,
    editingService,
    formData,
    onFormDataChange,
    onSubmit,
    onClose,
    onDeleteImage,
}: ServiceFormModalProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl border border-primary/15 bg-card p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-foreground">
                        {editingService ? 'Editar Serviço' : 'Adicionar Serviço'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label className={labelClass}>Nome *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => onFormDataChange({ name: e.target.value })}
                            placeholder="Ex: Sessão de Coaching"
                            className={inputClass}
                            required
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Descrição</label>
                        <textarea
                            value={formData.description}
                            onChange={e => onFormDataChange({ description: e.target.value })}
                            placeholder="Descrição opcional do serviço"
                            rows={2}
                            className={inputClass}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Duração (min) *</label>
                            <input
                                type="number"
                                min={1}
                                value={formData.durationMinutes}
                                onChange={e =>
                                    onFormDataChange({
                                        durationMinutes: Number(e.target.value) || 0,
                                    })
                                }
                                className={inputClass}
                                required
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Preço (R$) *</label>
                            <input
                                type="number"
                                min={0}
                                step={0.01}
                                value={formData.price === 0 ? '' : formData.price}
                                onChange={e =>
                                    onFormDataChange({
                                        price: Number(e.target.value) || 0,
                                    })
                                }
                                placeholder="0,00"
                                className={inputClass}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <ImageUpload
                            label="Imagem do serviço"
                            value={formData.imageUrl}
                            onChange={url => onFormDataChange({ imageUrl: url })}
                            folder="agendaflow/services"
                            showUrlFallback={false}
                            onBeforeRemove={onDeleteImage}
                            deferUpload
                            pendingFile={formData.pendingImageFile ?? null}
                            onPendingFileChange={file => onFormDataChange({ pendingImageFile: file ?? null })}
                        />
                    </div>

                    {editingService && (
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="form-isActive"
                                checked={formData.isActive}
                                onChange={e =>
                                    onFormDataChange({ isActive: e.target.checked })
                                }
                                className="h-4 w-4 rounded border-primary/15 text-primary focus:ring-primary"
                            />
                            <label
                                htmlFor="form-isActive"
                                className="text-sm font-medium text-foreground"
                            >
                                Serviço ativo
                            </label>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:opacity-90"
                        >
                            {editingService ? 'Salvar Alterações' : 'Criar Serviço'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
