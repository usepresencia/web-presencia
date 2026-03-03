/**
 * Modal para alterar senha via Firebase Auth (reauth + updatePassword).
 *
 * @module ChangePasswordModal
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { getFirebaseAuth } from '@/lib/firebase/config';
import {
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword,
} from 'firebase/auth';
import { Button } from '@/lib/ui/button';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { showToast } from '@/lib/errors/handler';

interface ChangePasswordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ChangePasswordModal({ open, onOpenChange }: ChangePasswordModalProps) {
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
            onOpenChange(false);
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

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            onClick={() => onOpenChange(false)}
        >
            <div
                className="w-full max-w-md rounded-xl border border-primary/15 bg-card p-6 shadow-lg"
                onClick={e => e.stopPropagation()}
            >
                <h2 id="change-password-title" className="text-lg font-semibold text-foreground">
                    Alterar senha
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    A senha é gerenciada pelo Firebase. Digite a senha atual e a nova senha.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                        <label htmlFor="current-password" className={labelClass}>
                            Senha atual
                        </label>
                        <input
                            id="current-password"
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
                        <label htmlFor="new-password" className={labelClass}>
                            Nova senha
                        </label>
                        <input
                            id="new-password"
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
                        <label htmlFor="confirm-password" className={labelClass}>
                            Confirmar nova senha
                        </label>
                        <input
                            id="confirm-password"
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
                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Alterando…' : 'Alterar senha'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
