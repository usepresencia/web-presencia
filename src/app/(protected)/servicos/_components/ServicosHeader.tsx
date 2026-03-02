/**
 * Cabeçalho da página de serviços com título e botão de adicionar.
 *
 * @module ServicosHeader
 * @author agendaflow.com.br
 */

'use client';

import { Plus } from 'lucide-react';

interface ServicosHeaderProps {
    onAddService: () => void;
}

export function ServicosHeader({ onAddService }: ServicosHeaderProps) {
    return (
        <div className="border-b border-border-light bg-card px-8 py-6 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">
                        Serviços
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Gerencie serviços e ofertas disponíveis
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAddService}
                    className="flex items-center gap-2 rounded-lg bg-primary-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90 whitespace-nowrap"
                >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span className="sm:hidden">Serviços</span>
                    <span className="hidden sm:inline">Adicionar serviço</span>
                </button>
            </div>
        </div>
    );
}
