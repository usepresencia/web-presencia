/**
 * Seletor de tenant/ambiente de trabalho após login.
 *
 * @module TenantSelector
 * @author agendaflow.com.br
 */

'use client';

import type { Tenant } from '@/lib/auth/auth.types';
import { showToast } from '@/lib/errors/handler';
import { validateTenantSelector } from '../_schemas/tenantSelector';
import { Building2, LogOut } from 'lucide-react';
import React, { useState } from 'react';
import { useAuth } from '@/lib/providers/AuthProvider';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';

function getTenantId(t: Tenant): string {
    return t.tenantId ?? t.id;
}

function getTenantLabel(t: Tenant): string {
    return t.tenantName ?? t.name ?? t.tenantSlug ?? t.id;
}

export function TenantSelector() {
    const { session, selectTenant, logout } = useAuth();
    const tenants = session?.tenants ?? [];
    const [selectedId, setSelectedId] = useState<string>(
        tenants.length === 1 ? getTenantId(tenants[0]) : '',
    );
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (tenants.length === 0) {
        return (
            <div className="w-full max-w-md space-y-8">
                <div className="text-center md:text-left">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
                        Ops, tivemos um problema!
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Sua conta não tem acesso a nenhum espaço. Entre em contato com o
                        administrador ou faça login com outra conta.
                    </p>
                </div>
                <div className="mt-8">
                    <button
                        type="button"
                        onClick={() => logout()}
                        className="flex w-full items-center justify-center gap-2 rounded-md border border-input bg-background px-3 py-2.5 text-sm font-medium text-foreground ring-1 ring-inset ring-input hover:bg-muted focus-visible:outline focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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

    const handleSubmit = (e: React.FormEvent) => {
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
        selectTenant(selectedId);
    };

    return (
        <div className="w-full max-w-md space-y-6">
            <div className="text-center md:text-left">
                <h2 className="mt-6 text-3xl font-bold tracking-tight text-foreground">
                    Entrar no seu espaço de trabalho
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Escolha seu ambiente
                </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
                <DropdownMenu
                    triggerSize="default"
                    triggerClassName="w-full min-w-[280px] rounded-xl border border-border/30 bg-transparent px-4 py-2.5 text-sm text-primary ring-0 hover:bg-primary/30 hover:text-primary"
                    options={tenants.map(t => ({
                        label: getTenantLabel(t),
                        Icon: <Building2 className="h-4 w-4 text-primary" />,
                        onClick: () => setSelectedId(getTenantId(t)),
                    }))}
                >
                    <span className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                        {selectedLabel}
                    </span>
                </DropdownMenu>

                <div>
                    <button
                        type="submit"
                        disabled={isSubmitting || !selectedId}
                        className="flex w-full justify-center rounded-md bg-primary-gradient px-3 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Continuar
                    </button>
                </div>
            </form>
        </div>
    );
}
