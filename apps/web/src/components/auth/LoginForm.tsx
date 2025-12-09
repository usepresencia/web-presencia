'use client';

import ClassicLoader from '@/components/loader';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from './AuthProvider';

export function LoginForm() {
    const { login, isLoading } = useAuth();
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!emailOrUsername || !password) {
            setError('Por favor, preencha todos os campos.');
            return;
        }

        const response = await login({ emailOrUsername, password });
        if (!response.success) {
            setError(response.error || 'Erro ao realizar login.');
        }
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center md:text-left">
                <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">
                    Bem-vindo de volta!
                </h2>
                <p className="mt-2 text-sm text-gray-600">Acesse sua conta para continuar.</p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            E-mail ou Usuário
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Mail className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                id="email"
                                name="email"
                                type="text"
                                autoComplete="username"
                                required
                                value={emailOrUsername}
                                onChange={e => setEmailOrUsername(e.target.value)}
                                className="block w-full rounded-md border-0 py-2.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgba(249,112,21,0.5)] sm:text-sm sm:leading-6"
                                placeholder="seu.email@exemplo.com"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Senha
                            </label>
                            <div className="text-sm">
                                <a
                                    href="#"
                                    className="font-medium text-[#F97015] hover:text-[#F97015]/80"
                                >
                                    Esqueceu a senha?
                                </a>
                            </div>
                        </div>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Lock className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="block w-full rounded-md border-0 py-2.5 pl-10 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgba(249,112,21,0.5)] sm:text-sm sm:leading-6"
                                placeholder="Digite sua senha"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 flex items-center pr-3"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                ) : (
                                    <Eye className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="rounded-md bg-red-50 p-4">
                        <div className="flex">
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-red-800">{error}</h3>
                            </div>
                        </div>
                    </div>
                )}

                <div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full justify-center rounded-md bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea5643] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        {isLoading ? (
                            <ClassicLoader className="h-5 w-5 border-2 border-white" />
                        ) : (
                            'Entrar'
                        )}
                    </button>
                </div>

                <div className="text-center text-sm text-gray-500">
                    Não tem uma conta?{' '}
                    <a href="#" className="font-semibold text-[#F97015] hover:text-[#F97015]/80">
                        Fale conosco!
                    </a>
                </div>
            </form>
        </div>
    );
}
