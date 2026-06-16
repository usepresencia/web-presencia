/**
 * Formulário de login com e-mail/senha e fluxo de redefinição de senha.
 *
 * @module LoginForm
 * @author presencia.com.br
 */

'use client';

import { sendPasswordResetAction } from '@/actions/auth';
import { validateLoginForm } from '@/lib/config/schema/auth';
import { showToast } from '@/lib/errors/handler';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type Mode = 'login' | 'reset' | 'sent';

export function LoginForm() {
    const { login, isLoading } = useAuth();
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [mode, setMode] = useState<Mode>('login');
    const [resetEmail, setResetEmail] = useState('');
    const [isSending, setIsSending] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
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

    const handleForgotPassword = () => {
        setResetEmail(emailOrUsername.includes('@') ? emailOrUsername : '');
        setError('');
        setMode('reset');
    };

    const handleSendReset = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSending(true);
        try {
            const result = await sendPasswordResetAction(resetEmail);
            if (result.success) {
                setMode('sent');
            } else {
                setError(result.error ?? AuthMessages.passwordResetFailed);
            }
        } finally {
            setIsSending(false);
        }
    };

    const goToLogin = () => {
        setMode('login');
        setError('');
    };

    if (mode === 'sent') {
        return (
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                        E-mail enviado!
                    </h2>
                    <p className="text-muted-foreground mt-2 text-sm">
                        Verifique sua caixa de entrada e siga o link para redefinir a senha. O link
                        expira em 1 hora.
                    </p>
                </div>
                <div>
                    <button
                        type="button"
                        onClick={goToLogin}
                        className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        Voltar para o login
                    </button>
                </div>
            </div>
        );
    }

    if (mode === 'reset') {
        return (
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                        Redefinir senha
                    </h2>
                    <p className="text-muted-foreground mt-2 text-sm">
                        Informe seu e-mail e enviaremos um link de redefinição.
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSendReset}>
                    <div>
                        <label
                            htmlFor="reset-email"
                            className="text-foreground block text-sm font-medium"
                        >
                            E-mail
                        </label>
                        <div className="relative mt-1 rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Mail
                                    className="text-muted-foreground h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <input
                                id="reset-email"
                                name="reset-email"
                                type="email"
                                autoComplete="email"
                                required
                                value={resetEmail}
                                onChange={e => setResetEmail(e.target.value)}
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent/50 block w-full rounded-md border-0 py-2.5 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                placeholder="seu.email@exemplo.com"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-secondary ring-destructive/30 rounded-md p-4 ring-1">
                            <div className="flex">
                                <div className="ml-3">
                                    <h3 className="text-destructive text-sm font-medium">
                                        {error}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            type="submit"
                            disabled={isSending}
                            className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSending && <Loader2 className="h-4 w-4 animate-spin" />}
                            Enviar link de redefinição
                        </button>
                        <button
                            type="button"
                            onClick={goToLogin}
                            className="text-muted-foreground hover:text-foreground flex w-full justify-center text-sm transition-colors"
                        >
                            Voltar para o login
                        </button>
                    </div>
                </form>
            </div>
        );
    }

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
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent/50 block w-full rounded-md border-0 py-2.5 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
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
                                <button
                                    type="button"
                                    onClick={handleForgotPassword}
                                    className="text-primary hover:text-primary/80 font-medium transition-colors"
                                >
                                    Esqueceu a senha?
                                </button>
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
                                className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent/50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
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
                        className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Entrar
                    </button>
                </div>
            </form>
        </div>
    );
}
