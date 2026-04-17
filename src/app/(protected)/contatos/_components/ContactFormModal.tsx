/**
 * Modal de formulário para criar, editar ou reativar contato.
 *
 * @module ContactFormModal
 * @author agendaflow.com.br
 */

'use client';

import type {
    CreateContactDto,
    ProfessionalContactDTO,
    ProfessionalContactStage,
} from '@/lib/api-client';
import { normalizePhoneNumber } from '@/lib/phone/normalize';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { X } from 'lucide-react';
import { STAGE_LABELS } from '../_utils/constants';

export type ContactFormMode = 'create' | 'edit' | 'reactivate';

export interface ContactFormData {
    name: string;
    email: string;
    phoneE164: string;
    tagsStr: string;
    stage: ProfessionalContactStage;
    isBlocked: boolean;
}

const STAGE_OPTIONS: ProfessionalContactStage[] = [
    'new',
    'engaged',
    'customer',
    'loyal',
    'inactive',
];

function parseTags(s: string): string[] {
    return s
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);
}

export function contactToFormData(c: ProfessionalContactDTO | null): ContactFormData {
    if (!c)
        return {
            name: '',
            email: '',
            phoneE164: '',
            tagsStr: '',
            stage: 'new',
            isBlocked: false,
        };
    return {
        name: c.name ?? '',
        email: c.email ?? '',
        phoneE164: normalizePhoneNumber(c.phoneE164),
        tagsStr: (c.tags ?? []).join(', '),
        stage: (c.stage as ProfessionalContactStage) ?? 'new',
        isBlocked: c.isBlocked ?? false,
    };
}

export function formDataToCreateBody(data: ContactFormData): CreateContactDto {
    const tags = parseTags(data.tagsStr);
    const body: CreateContactDto = {
        name: data.name.trim() || undefined,
        email: data.email.trim() || undefined,
        phoneE164: normalizePhoneNumber(data.phoneE164) || undefined,
        stage: data.stage,
    };
    if (tags.length > 0) body.tags = tags;
    return body;
}

export function formDataToPatchBody(data: ContactFormData) {
    const tags = parseTags(data.tagsStr);
    return {
        name: data.name.trim() || undefined,
        email: data.email.trim() || undefined,
        stage: data.stage,
        tags,
        isBlocked: data.isBlocked,
    };
}

interface ContactFormModalProps {
    open: boolean;
    mode: ContactFormMode;
    contact: ProfessionalContactDTO | null;
    formData: ContactFormData;
    onFormDataChange: (data: Partial<ContactFormData>) => void;
    onSubmit: (e: React.FormEvent) => void;
    onClose: () => void;
    isSubmitting?: boolean;
}

export function ContactFormModal({
    open,
    mode,
    contact,
    formData,
    onFormDataChange,
    onSubmit,
    onClose,
    isSubmitting = false,
}: ContactFormModalProps) {
    if (!open) return null;

    const title =
        mode === 'reactivate'
            ? 'Reativar contato'
            : mode === 'edit'
              ? 'Editar contato'
              : 'Adicionar contato';

    const isEdit = mode === 'edit';
    const isCreateOrReactivate = mode === 'create' || mode === 'reactivate';
    const hasExistingContact = !!contact;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="border-primary/15 bg-card w-full max-w-lg rounded-xl border p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-foreground text-2xl font-bold">{title}</h2>
                        {hasExistingContact && mode !== 'create' && (
                            <p className="text-muted-foreground mt-1 text-sm">
                                Contato atual: {contact?.name || 'Sem nome'}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground rounded-lg p-1 transition-colors"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label className={labelClass}>Nome</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => onFormDataChange({ name: e.target.value })}
                            placeholder="Nome do contato"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>E-mail</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={e => onFormDataChange({ email: e.target.value })}
                            placeholder="email@exemplo.com"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Telefone {isEdit ? ' (não editável)' : ''}
                        </label>
                        <input
                            type="text"
                            value={formData.phoneE164}
                            onChange={e =>
                                isCreateOrReactivate &&
                                onFormDataChange({ phoneE164: e.target.value })
                            }
                            placeholder="+5511999999999"
                            className={inputClass}
                            readOnly={isEdit}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Estágio</label>
                        <select
                            value={formData.stage}
                            onChange={e =>
                                onFormDataChange({
                                    stage: e.target.value as ProfessionalContactStage,
                                })
                            }
                            className={inputClass}
                        >
                            {STAGE_OPTIONS.map(s => (
                                <option key={s} value={s}>
                                    {STAGE_LABELS[s]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className={labelClass}>Tags (separadas por vírgula)</label>
                        <input
                            type="text"
                            value={formData.tagsStr}
                            onChange={e => onFormDataChange({ tagsStr: e.target.value })}
                            placeholder="tag1, tag2"
                            className={inputClass}
                        />
                    </div>

                    {isEdit && (
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="form-isBlocked"
                                checked={formData.isBlocked}
                                onChange={e => onFormDataChange({ isBlocked: e.target.checked })}
                                className="border-primary/15 text-primary focus:ring-primary h-4 w-4 rounded"
                            />
                            <label
                                htmlFor="form-isBlocked"
                                className="text-foreground text-sm font-medium"
                            >
                                Contato bloqueado
                            </label>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="border-primary/15 bg-card text-foreground hover:bg-muted rounded-lg border px-4 py-2 text-sm font-medium shadow-sm transition-colors disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-colors hover:opacity-90 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? 'Salvando...'
                                : mode === 'reactivate'
                                  ? 'Reativar'
                                  : isEdit
                                    ? 'Salvar alterações'
                                    : 'Criar contato'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
