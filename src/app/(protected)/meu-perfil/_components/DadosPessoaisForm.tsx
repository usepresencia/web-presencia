/**
 * Formulário Dados Pessoais: nome, telefone, e-mail (readonly), link Alterar senha, Cancelar/Salvar com confirmação e toasts.
 *
 * @module DadosPessoaisForm
 * @author agendaflow.com.br
 */
'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/lib/auth/auth.types';
import type { ProfessionalProfile } from '@/lib/api-client';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { Button } from '@/lib/ui/button';
import { ChangePasswordModal } from './ChangePasswordModal';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';

interface DadosPessoaisFormProps {
    user: User | null;
    profile: ProfessionalProfile;
    onSave: (payload: { name?: string; phone?: string }) => void;
    saving: boolean;
}

export function DadosPessoaisForm({ user, profile, onSave, saving }: DadosPessoaisFormProps) {
    const [name, setName] = useState(profile?.name ?? user?.name ?? '');
    const [phone, setPhone] = useState(profile?.phone ?? profile?.phoneE164 ?? '');
    const [changePasswordOpen, setChangePasswordOpen] = useState(false);
    const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
    const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);

    useEffect(() => {
        setName(profile?.name ?? user?.name ?? '');
        setPhone(profile?.phone ?? profile?.phoneE164 ?? '');
    }, [profile?.name, profile?.phone, profile?.phoneE164, user?.name]);

    const email = user?.email ?? '';
    const hasChanges =
        name !== (profile?.name ?? user?.name ?? '') ||
        phone !== (profile?.phone ?? profile?.phoneE164 ?? '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (hasChanges) setSaveConfirmOpen(true);
    };

    const handleSaveClick = () => {
        if (!hasChanges) return;
        setSaveConfirmOpen(true);
    };

    const handleConfirmSave = () => {
        onSave({ name: name.trim() || undefined, phone: phone.trim() || undefined });
        setSaveConfirmOpen(false);
    };

    const handleCancelClick = () => {
        if (hasChanges) setCancelConfirmOpen(true);
    };

    const handleConfirmCancel = () => {
        setName(profile?.name ?? user?.name ?? '');
        setPhone(profile?.phone ?? profile?.phoneE164 ?? '');
        setCancelConfirmOpen(false);
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="mb-3 text-lg font-semibold text-foreground">Dados pessoais</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                    Informações da sua conta. O e-mail não pode ser alterado aqui.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="perfil-nome" className={labelClass}>
                            Nome
                        </label>
                        <input
                            id="perfil-nome"
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Seu nome"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="perfil-telefone" className={labelClass}>
                            Telefone
                        </label>
                        <input
                            id="perfil-telefone"
                            type="tel"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            placeholder="(11) 91234-5678"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label htmlFor="perfil-email" className={labelClass}>
                            E-mail
                        </label>
                        <input
                            id="perfil-email"
                            type="email"
                            value={email}
                            readOnly
                            className={inputClass + ' cursor-default bg-muted/50'}
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                            Entre em contato para alterar seu e-mail.
                        </p>
                    </div>

                    <div>
                        <label className={labelClass}>Senha</label>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground">••••••••</span>
                            <button
                                type="button"
                                onClick={() => setChangePasswordOpen(true)}
                                className="cursor-pointer border-none bg-transparent p-0 font-inherit text-primary no-underline hover:underline focus:underline focus:outline-none"
                            >
                                Alterar senha
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancelClick}
                            disabled={saving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSaveClick}
                            disabled={saving || !hasChanges}
                        >
                            {saving ? 'Salvando…' : 'Salvar'}
                        </Button>
                    </div>
                </form>
            </div>

            <ChangePasswordModal
                open={changePasswordOpen}
                onOpenChange={setChangePasswordOpen}
            />

            <ConfirmationDialog
                open={cancelConfirmOpen}
                onOpenChange={setCancelConfirmOpen}
                title="Descartar alterações?"
                description="As alterações não salvas serão perdidas. Deseja continuar?"
                cancelLabel="Manter"
                confirmLabel="Descartar"
                variant="destructive"
                onConfirm={handleConfirmCancel}
            />

            <ConfirmationDialog
                open={saveConfirmOpen}
                onOpenChange={setSaveConfirmOpen}
                title="Salvar alterações?"
                description="As alterações nos dados pessoais serão salvas."
                confirmLabel="Salvar"
                onConfirm={handleConfirmSave}
            />
        </div>
    );
}
