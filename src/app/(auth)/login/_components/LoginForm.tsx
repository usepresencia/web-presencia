/**
 * Formulário de login com e-mail/senha e validação.
 *
 * @module LoginForm
 * @author agendaflow.com.br
 */

'use client';

import { showToast } from '@/lib/errors/handler';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Skeleton } from '@/lib/ui/Skeleton';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { validateLoginForm } from '../_schemas/loginForm';

export function LoginForm() {
    const { login, isLoading } = useAuth();
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const validation = validateLoginForm({ emailOrUsername, password });
        if (!validation.success) {
            setError(validation.message);
            return;
        }

        const response = await login({ emailOrUsername, password });
        if (!response.success) {
            const message = response.error || AuthMessages.invalidCredentials;
            const isNotActivated = message === AuthMessages.notActivated;
            setError(message);
            showToast({
                title: isNotActivated ? 'Conta não ativada' : 'Erro no login',
                message,
                variant: 'error',
            });
        }
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center md:text-left">
                <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                    Bem-vindo de volta!
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">
                    Acesse sua conta para continuar.
                </p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="text-foreground block text-sm font-medium"
                        >
                            E-mail ou Usuário
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Mail
                                    className="text-muted-foreground h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <input
                                id="email"
                                name="email"
                                type="text"
                                autoComplete="username"
                                required
                                value={emailOrUsername}
                                onChange={e => setEmailOrUsername(e.target.value)}
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent focus:ring-opacity-50 block w-full rounded-md border-0 py-2.5 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                placeholder="seu.email@exemplo.com"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="password"
                                className="text-foreground block text-sm font-medium"
                            >
                                Senha
                            </label>
                            <div className="text-sm">
                                <a
                                    href="https://use.agendaflow.com.br/recover-password"
                                    className="text-accent font-medium hover:opacity-80"
                                >
                                    Esqueceu a senha?
                                </a>
                            </div>
                        </div>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock
                                    className="text-muted-foreground h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent focus:ring-opacity-50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                placeholder="digite sua senha"
                            />
                            <button
                                type="button"
                                className="text-muted-foreground absolute inset-y-0 right-0 flex items-center pr-3"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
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
                            'Entrar'
                        )}
                    </button>
                </div>

                <div className="text-muted-foreground text-center text-sm">
                    Não tem uma conta?{' '}
                    <a
                        href="https://use.agendaflow.com.br/checkout"
                        className="text-accent font-semibold hover:opacity-80"
                    >
                        Cadastre-se!
                    </a>
                </div>
            </form>
        </div>
    );
}
