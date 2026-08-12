'use client';

import { confirmPasswordResetAction, verifyPasswordResetCodeAction } from '@/actions/auth';
import { Auth as AuthMessages } from '@/lib/errors/messages';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';

interface Props {
    oobCode: string;
}

type State = 'verifying' | 'form' | 'success' | 'error';

export function ResetPasswordAction({ oobCode }: Props) {
    const [state, setState] = useState<State>('verifying');
    const [accountEmail, setAccountEmail] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const hasVerified = useRef(false);

    useEffect(() => {
        if (hasVerified.current) return;
        hasVerified.current = true;

        verifyPasswordResetCodeAction(oobCode)
            .then(result => {
                if (result.success) {
                    setAccountEmail(result.email);
                    setState('form');
                } else {
                    setErrorMessage(result.error);
                    setState('error');
                }
            })
            .catch(() => {
                setErrorMessage('Não foi possível verificar o link. Tente novamente.');
                setState('error');
            });
    }, [oobCode]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (password.length < 6) {
            setFormError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        if (password !== confirmPassword) {
            setFormError('As senhas não coincidem.');
            return;
        }

        setIsSubmitting(true);
        const result = await confirmPasswordResetAction(oobCode, password);
        setIsSubmitting(false);

        if (result.success) {
            setState('success');
        } else {
            setFormError(result.error ?? AuthMessages.passwordResetFailed);
        }
    };

    if (state === 'verifying') {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="border-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                    <p className="text-muted-foreground text-sm">Verificando link…</p>
                </div>
            </div>
        );
    }

    if (state === 'error') {
        return (
            <div className="flex min-h-screen items-center justify-center p-8">
                <div className="w-full max-w-md space-y-4 text-center">
                    <div className="bg-secondary ring-destructive/30 rounded-xl p-6 ring-1">
                        <p className="text-destructive text-sm font-medium">{errorMessage}</p>
                    </div>
                    <Link
                        href="/login"
                        className="text-primary hover:text-primary/80 text-sm transition-colors"
                    >
                        Voltar ao login
                    </Link>
                </div>
            </div>
        );
    }

    if (state === 'success') {
        return (
            <div className="flex min-h-screen items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center md:text-left">
                        <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                            Senha redefinida!
                        </h2>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Sua senha foi atualizada com sucesso. Acesse o painel com a nova senha.
                        </p>
                    </div>
                    <Link
                        href="/login"
                        className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        Ir para o login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-8">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                        Redefinir senha
                    </h2>
                    {accountEmail && (
                        <p className="text-muted-foreground mt-2 text-sm">
                            Conta: <span className="font-medium">{accountEmail}</span>
                        </p>
                    )}
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label
                                htmlFor="new-password"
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
                                    id="new-password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent/50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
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
                                htmlFor="confirm-password"
                                className="text-foreground block text-sm font-medium"
                            >
                                Confirmar nova senha
                            </label>
                            <div className="relative mt-1 rounded-md shadow-sm">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <Lock
                                        className="text-muted-foreground h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </div>
                                <input
                                    id="confirm-password"
                                    type={showConfirm ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    required
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    className="text-foreground ring-input placeholder:text-muted-foreground focus:ring-accent/50 block w-full rounded-md border-0 py-2.5 pr-10 pl-10 ring-1 ring-inset focus:ring-2 focus:outline-none focus:ring-inset sm:text-sm sm:leading-6"
                                    placeholder="repita a nova senha"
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

                    {formError && (
                        <div className="bg-secondary ring-destructive/30 rounded-md p-4 ring-1">
                            <div className="flex">
                                <div className="ml-3">
                                    <h3 className="text-destructive text-sm font-medium">
                                        {formError}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        Salvar nova senha
                    </button>
                </form>
            </div>
        </div>
    );
}
