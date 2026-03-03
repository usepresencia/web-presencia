/**
 * Formulário Biografia: bio, nome, telefone, e-mail (readonly), link Alterar senha (inline Firebase). PATCH /professional/me sem senha.
 *
 * @module BiografiaForm
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalProfile } from '@/lib/api-client';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { useEffect, useState } from 'react';
import { ChangePasswordFields } from './ChangePasswordFields';

const textareaClass =
    'mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent min-h-[120px] resize-y';

interface BiografiaFormProps {
    profile: ProfessionalProfile;
    onSave: (payload: { bio?: string | null; name?: string; phone?: string }) => void;
    saving: boolean;
}

export function BiografiaForm({ profile, onSave, saving }: BiografiaFormProps) {
    const { user } = useAuth();
    const [bio, setBio] = useState(profile?.bio ?? '');
    const [name, setName] = useState(profile?.name ?? user?.name ?? '');
    const [phone, setPhone] = useState(profile?.phone ?? profile?.phoneE164 ?? '');
    const [showPasswordFields, setShowPasswordFields] = useState(false);
    const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
    const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);

    useEffect(() => {
        setBio(profile?.bio ?? '');
        setName(profile?.name ?? user?.name ?? '');
        setPhone(profile?.phone ?? profile?.phoneE164 ?? '');
    }, [profile?.bio, profile?.name, profile?.phone, profile?.phoneE164, user?.name]);

    const email = user?.email ?? '';
    const hasChanges =
        bio !== (profile?.bio ?? '') ||
        name !== (profile?.name ?? user?.name ?? '') ||
        phone !== (profile?.phone ?? profile?.phoneE164 ?? '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (hasChanges) setSaveConfirmOpen(true);
    };

    const handleConfirmSave = () => {
        onSave({
            bio: bio.trim() || undefined,
            name: name.trim() || undefined,
            phone: phone.trim() || undefined,
        });
        setSaveConfirmOpen(false);
    };

    const handleCancelClick = () => {
        if (hasChanges) setCancelConfirmOpen(true);
    };

    const handleConfirmCancel = () => {
        setBio(profile?.bio ?? '');
        setName(profile?.name ?? user?.name ?? '');
        setPhone(profile?.phone ?? profile?.phoneE164 ?? '');
        setCancelConfirmOpen(false);
    };

    return (
        <div className="space-y-6">
            <div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="perfil-bio" className={labelClass}>
                            Biografia
                        </label>
                        <textarea
                            id="perfil-bio"
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            placeholder="Sua biografia..."
                            className={textareaClass}
                            rows={4}
                        />
                    </div>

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
                            className={inputClass + ' bg-muted/50 cursor-default'}
                        />
                        <p className="text-muted-foreground mt-1 text-xs">
                            Entre em contato para alterar seu e-mail.
                        </p>
                    </div>

                    <div>
                        <button
                            type="button"
                            onClick={() => setShowPasswordFields(prev => !prev)}
                            className="font-inherit text-primary cursor-pointer border-none bg-transparent p-0 no-underline hover:underline focus:underline focus:outline-none"
                        >
                            {showPasswordFields ? 'Ocultar' : 'Alterar senha'}
                        </button>
                        {showPasswordFields && (
                            <ChangePasswordFields onClose={() => setShowPasswordFields(false)} />
                        )}
                    </div>

                    <div className="flex justify-between gap-2 pt-2">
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
                            onClick={() => hasChanges && setSaveConfirmOpen(true)}
                            disabled={saving || !hasChanges}
                        >
                            {saving ? 'Salvando…' : 'Salvar'}
                        </Button>
                    </div>
                </form>
            </div>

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
                description="As alterações serão salvas."
                confirmLabel="Salvar"
                onConfirm={handleConfirmSave}
            />
        </div>
    );
}
