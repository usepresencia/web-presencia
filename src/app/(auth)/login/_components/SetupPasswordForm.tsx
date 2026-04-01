/**
 * Formulário de configuração de senha para usuários no primeiro login.
 *
 * @module SetupPasswordForm
 * @author agendaflow.com.br
 */

'use client';

import { showToast } from '@/lib/errors/handler';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Skeleton } from '@/lib/ui/Skeleton';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';

export function SetupPasswordForm() {
    const { setupPassword, logout, isLoading } = useAuth();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        if (password !== confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }

        try {
            await setupPassword(password);
        } catch {
            const message = 'Não foi possível configurar a senha. Tente novamente.';
            setError(message);
            showToast({ title: 'Erro', message, variant: 'error' });
            await logout();
        }
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center md:text-left">
                <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                    Configure sua senha
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                    Crie uma senha segura para acessar sua conta.
                </p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="setup-password"
                            className="text-foreground block text-sm font-medium"
                        >
                            Nova senha
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock
                                    className="text-muted-foreground h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <input
                                id="setup-password"
                                name="setup-password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent focus:ring-opacity-50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                placeholder="mínimo 6 caracteres"
                            />
                            <button
                                type="button"
                                className="text-muted-foreground absolute inset-y-0 right-0 flex items-center pr-3"
                                onClick={() => setShowPassword(p => !p)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                                ) : (
                                    <Eye className="h-5 w-5" aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="setup-confirm"
                            className="text-foreground block text-sm font-medium"
                        >
                            Confirmar senha
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock
                                    className="text-muted-foreground h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <input
                                id="setup-confirm"
                                name="setup-confirm"
                                type={showConfirm ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent focus:ring-opacity-50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                placeholder="repita a senha"
                            />
                            <button
                                type="button"
                                className="text-muted-foreground absolute inset-y-0 right-0 flex items-center pr-3"
                                onClick={() => setShowConfirm(p => !p)}
                            >
                                {showConfirm ? (
                                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                                ) : (
                                    <Eye className="h-5 w-5" aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-secondary ring-destructive/30 rounded-md p-4 ring-1">
                        <div className="flex">
                            <div className="ml-3">
                                <h3 className="text-destructive text-sm font-medium">{error}</h3>
                            </div>
                        </div>
                    </div>
                )}

                <div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading ? (
                            <Skeleton className="h-5 w-20 rounded bg-white/30" />
                        ) : (
                            'Confirmar senha'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
