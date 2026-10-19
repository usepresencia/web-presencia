/**
 * Seletor de tenant/ambiente de trabalho após login.
 *
 * @module TenantSelector
 * @author presencia.com.br
 */

'use client';

import {
    getTenantId,
    getTenantLabel,
    isInternalAdmin,
    isInternalUser,
} from '@/lib/auth/auth.utils';
import { validateTenantSelector } from '@/lib/config/schema/auth';
import { showToast } from '@/lib/errors/handler';
import { useAuth } from '@/lib/providers/AuthProvider';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Building2, Calculator, LogOut, UserCog } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';

export function TenantSelector() {
    const { sessionInfo, selectTenant, logout, user } = useAuth();
    const isInternal = isInternalUser(user);
    const canOpenKontal = isInternalAdmin(user);
    const tenants = useMemo(
        () => (sessionInfo?.tenants ?? []).filter(t => t.isActive),
        [sessionInfo?.tenants],
    );
    const [selectedId, setSelectedId] = useState<string>(
        tenants.length === 1 ? getTenantId(tenants[0]) : '',
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    const searchParams = useSearchParams();
    const tenantParam = searchParams.get('tenant');
    const autoSelectDone = useRef(false);

    useEffect(() => {
        if (!tenantParam || !tenants.length || autoSelectDone.current) return;
        const match = tenants.find(t => getTenantId(t) === tenantParam);
        if (match) {
            autoSelectDone.current = true;
            const id = getTenantId(match);
            setSelectedId(id);
            setIsSubmitting(true);
            selectTenant(id).catch(() => setIsSubmitting(false));
        }
    }, [tenantParam, tenants, selectTenant]);

    if (tenants.length === 0) {
        if (isInternal) {
            return (
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center md:text-left">
                        <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                            Painel Presencia
                        </h2>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Acesse o painel administrativo da plataforma.
                        </p>
                    </div>
                    <div className="mt-8 space-y-3">
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => logout()}
                                className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                            >
                                <LogOut className="h-4 w-4" aria-hidden="true" />
                                Voltar
                            </button>
                            {/* <a> nativa: next/link faz RSC-prefetch ao montar, independente de
                        target, e essa rota sempre redireciona cross-origin (CORS). */}
                            <a
                                href="/api/admin-redirect"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                            >
                                <UserCog className="h-4 w-4" aria-hidden="true" />
                                Painel Administrador
                            </a>
                        </div>
                        {canOpenKontal && (
                            <a
                                href="/api/kontal-redirect"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                            >
                                <Calculator className="h-5 w-5" aria-hidden="true" />
                                Acessar Kontal
                            </a>
                        )}
                    </div>
                </div>
            );
        }

        return (
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                        Ops, tivemos um problema!
                    </h2>
                    <p className="text-muted-foreground mt-2 text-sm">
                        Sua conta não tem acesso a nenhum espaço. Entre em contato com o
                        administrador ou faça login com outra conta.
                    </p>
                </div>
                <div className="mt-8">
                    <button
                        type="button"
                        onClick={() => logout()}
                        className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                    >
                        <LogOut className="h-5 w-5" aria-hidden="true" />
                        Voltar
                    </button>
                </div>
            </div>
        );
    }

    const selectedTenant = tenants.find(t => getTenantId(t) === selectedId);
    const selectedLabel = selectedTenant ? getTenantLabel(selectedTenant) : 'Selecione...';

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const validation = validateTenantSelector({ selectedId });
        if (!validation.success) {
            showToast({
                title: 'Atenção',
                message: validation.message,
                variant: 'warning',
            });
            return;
        }
        setIsSubmitting(true);
        selectTenant(selectedId).catch(() => setIsSubmitting(false));
    };

    return (
        <div className="w-full max-w-md space-y-6">
            <div className="text-center md:text-left">
                <h2 className="text-foreground mt-6 text-3xl font-bold tracking-tight">
                    Entrar no seu espaço de trabalho
                </h2>
                <p className="text-muted-foreground mt-2 text-sm">Escolha seu ambiente</p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
                <DropdownMenu
                    triggerSize="default"
                    triggerClassName="w-full min-w-70 rounded-xl border border-border/30 bg-transparent px-4 py-2.5 text-sm text-primary ring-0 hover:bg-primary/30 hover:text-primary"
                    options={tenants.map(t => ({
                        label: getTenantLabel(t),
                        Icon: <Building2 className="text-primary h-4 w-4" />,
                        onClick: () => setSelectedId(getTenantId(t)),
                    }))}
                >
                    <span className="flex items-center gap-2">
                        <Building2 className="text-muted-foreground h-5 w-5" />
                        {selectedLabel}
                    </span>
                </DropdownMenu>

                <div className="space-y-3">
                    {isInternal ? (
                        <>
                            <button
                                type="submit"
                                disabled={isSubmitting || !selectedId}
                                className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex w-full justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Continuar
                            </button>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => logout()}
                                    className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" />
                                    Voltar
                                </button>
                                <a
                                    href="/api/admin-redirect"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                                >
                                    <UserCog className="h-4 w-4" aria-hidden="true" />
                                    Painel Administrador
                                </a>
                            </div>
                        </>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={isSubmitting || !selectedId}
                                className="bg-primary-gradient text-primary-foreground focus-visible:outline-ring flex flex-1 justify-center rounded-md px-3 py-2.5 text-sm font-semibold shadow-sm transition-all hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Continuar
                            </button>

                            <button
                                type="button"
                                onClick={() => logout()}
                                className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                            >
                                <LogOut className="h-4 w-4" aria-hidden="true" />
                                Voltar
                            </button>
                        </div>
                    )}

                    {canOpenKontal && (
                        <a
                            href="/api/kontal-redirect"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-input bg-background text-foreground ring-input hover:bg-muted focus-visible:ring-accent flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-medium ring-1 ring-inset focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline"
                        >
                            <Calculator className="h-4 w-4" aria-hidden="true" />
                            Kontal
                        </a>
                    )}
                </div>
            </form>
        </div>
    );
}
