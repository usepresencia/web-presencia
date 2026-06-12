/**
 * Cabeçalho da página de expediente com título e botão de salvar.
 *
 * @module ExpedienteHeader
 * @author agendaflow.com.br
 */
'use client';

import { Calendar, Loader2 } from 'lucide-react';

interface ExpedienteHeaderProps {
    onSave: () => void;
    saving: boolean;
    loading: boolean;
}

export function ExpedienteHeader({ onSave, saving, loading }: ExpedienteHeaderProps) {
    return (
        <div className="border-border-light bg-card border-b px-4 py-4 shadow-sm sm:px-8 sm:py-6">
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="text-foreground text-2xl font-bold">Expediente</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Configure os horários em que você atende.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onSave}
                    disabled={loading || saving}
                    className="bg-primary-gradient text-primary-foreground flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap shadow-sm transition-colors hover:opacity-90 disabled:opacity-50"
                >
                    {saving ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    ) : (
                        <Calendar className="h-4 w-4 shrink-0" />
                    )}
                    <span className="sm:hidden">{saving ? 'Salvando...' : 'Salvar'}</span>
                    <span className="hidden sm:inline">
                        {saving ? 'Salvando...' : 'Salvar expediente'}
                    </span>
                </button>
            </div>
        </div>
    );
}
