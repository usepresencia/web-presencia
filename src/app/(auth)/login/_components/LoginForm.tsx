/**
 * Formulário de login com e-mail/senha e validação.
 *
 * @module LoginForm
 * @author agendaflow.com.br
 */

'use client';

import { Skeleton } from '@/lib/ui/Skeleton';
import { showToast } from '@/lib/errors/handler';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { validateLoginForm } from '../_schemas/loginForm';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '@/lib/providers/AuthProvider';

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
            setError(message);
            showToast({
                title: 'Erro no login',
                message,
                variant: 'error',
            });
        }
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center md:text-left">
                <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
                    Bem-vindo de volta!
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Acesse sua conta para continuar.
                </p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-foreground"
                        >
                            E-mail ou Usuário
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Mail
                                    className="h-5 w-5 text-muted-foreground"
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
                                className="block w-full rounded-md border-0 py-2.5 pl-10 text-foreground ring-1 ring-inset ring-input placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent focus:ring-opacity-50 sm:text-sm sm:leading-6"
                                placeholder="seu.email@exemplo.com"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-foreground"
                            >
                                Senha
                            </label>
                            <div className="text-sm">
                                <a
                                    href="#"
                                    className="font-medium text-accent hover:opacity-80"
                                >
                                    Esqueceu a senha?
                                </a>
                            </div>
                        </div>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock
                                    className="h-5 w-5 text-muted-foreground"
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
                                className="block w-full rounded-md border-0 py-2.5 pl-10 pr-10 text-foreground ring-1 ring-inset ring-input placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent focus:ring-opacity-50 sm:text-sm sm:leading-6"
                                placeholder="digite sua senha"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground"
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
                    <div className="rounded-md bg-secondary p-4 ring-1 ring-destructive/30">
                        <div className="flex">
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-destructive">
                                    {error}
                                </h3>
                            </div>
                        </div>
                    </div>
                )}

                <div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full justify-center rounded-md bg-primary-gradient px-3 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {isLoading ? (
                            <Skeleton className="h-5 w-20 rounded bg-white/30" />
                        ) : (
                            'Entrar'
                        )}
                    </button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    Não tem uma conta?{' '}
                    <a href="#" className="font-semibold text-accent hover:opacity-80">
                        Cadastre-se!
                    </a>
                </div>
            </form>
        </div>
    );
}
