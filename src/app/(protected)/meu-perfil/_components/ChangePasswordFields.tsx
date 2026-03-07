/**
 * Bloco inline para alterar senha via Firebase (reauth + updatePassword).
 * Exibido quando o usuário clica em "Alterar senha". Não envia nada à API de perfil.
 *
 * @module ChangePasswordFields
 * @author agendaflow.com.br
 */
'use client';

import { showToast } from '@/lib/errors/handler';
import { getFirebaseAuth } from '@/lib/firebase/config';
import { Button } from '@/lib/ui/button';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useState } from 'react';

interface ChangePasswordFieldsProps {
    onClose: () => void;
}

export function ChangePasswordFields({ onClose }: ChangePasswordFieldsProps) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const getEmail = () => {
        const auth = getFirebaseAuth();
        return auth.currentUser?.email ?? '';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            showToast({
                title: 'Senhas não conferem.',
                message: 'A nova senha e a confirmação devem ser iguais.',
                variant: 'error',
            });
            return;
        }
        if (newPassword.length < 6) {
            showToast({
                title: 'Senha fraca.',
                message: 'A nova senha deve ter pelo menos 6 caracteres.',
                variant: 'error',
            });
            return;
        }

        setLoading(true);
        try {
            const auth = getFirebaseAuth();
            const firebaseUser = auth.currentUser;
            const email = getEmail();
            if (!firebaseUser || !email) {
                showToast({
                    title: 'Erro.',
                    message: 'Sessão inválida. Faça login novamente.',
                    variant: 'error',
                });
                return;
            }

            const credential = EmailAuthProvider.credential(email, currentPassword);
            await reauthenticateWithCredential(firebaseUser, credential);
            await updatePassword(firebaseUser, newPassword);

            showToast({
                title: 'Senha alterada.',
                message: 'Sua senha foi atualizada com sucesso.',
                variant: 'success',
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            onClose();
        } catch (err) {
            const message = err instanceof Error ? err.message : '';
            if (message.includes('wrong-password') || message.includes('invalid-credential')) {
                showToast({
                    title: 'Senha atual incorreta.',
                    message: 'Verifique a senha atual e tente novamente.',
                    variant: 'error',
                });
            } else {
                showToast({
                    title: 'Erro ao alterar senha.',
                    message: message || 'Tente novamente mais tarde.',
                    variant: 'error',
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="border-primary/15 bg-muted/30 mt-3 space-y-4 rounded-lg border p-4"
        >
            <div>
                <label htmlFor="inline-current-password" className={labelClass}>
                    Senha atual
                </label>
                <input
                    id="inline-current-password"
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className={inputClass}
                    autoComplete="current-password"
                />
            </div>
            <div>
                <label htmlFor="inline-new-password" className={labelClass}>
                    Nova senha
                </label>
                <input
                    id="inline-new-password"
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className={inputClass}
                    autoComplete="new-password"
                />
            </div>
            <div>
                <label htmlFor="inline-confirm-password" className={labelClass}>
                    Confirmar nova senha
                </label>
                <input
                    id="inline-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className={inputClass}
                    autoComplete="new-password"
                />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                    {loading ? 'Alterando…' : 'Alterar senha'}
                </Button>
            </div>
        </form>
    );
}
