/**
 * Cabeçalho da página de contatos com título e botão de adicionar.
 *
 * @module ContatosHeader
 * @author agendaflow.com.br
 */
'use client';

import { Plus } from 'lucide-react';

interface ContatosHeaderProps {
    onAddContact?: () => void;
}

export function ContatosHeader({ onAddContact }: ContatosHeaderProps) {
    return (
        <div className="border-b border-border-light bg-card px-8 py-6 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">
                        Contatos
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Gerencie seus contatos com clientes
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onAddContact}
                    className="flex items-center gap-2 rounded-lg bg-primary-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90 whitespace-nowrap"
                >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span className="sm:hidden">Contatos</span>
                    <span className="hidden sm:inline">Adicionar contato</span>
                </button>
            </div>
        </div>
    );
}
