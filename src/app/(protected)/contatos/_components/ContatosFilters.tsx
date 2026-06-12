/**
 * Filtros de busca, estágio e tag para a lista de contatos.
 *
 * @module ContatosFilters
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalContactStage } from '@/api/contacts';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Search } from 'lucide-react';
import { STAGE_LABELS } from '../_utils/constants';

interface ContatosFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    stage: ProfessionalContactStage | '';
    onStageChange: (value: ProfessionalContactStage | '') => void;
    tag: string;
    onTagChange: (value: string) => void;
}

const STAGE_OPTIONS: (ProfessionalContactStage | '')[] = [
    '',
    'new',
    'engaged',
    'customer',
    'loyal',
    'inactive',
];

export function ContatosFilters({
    search,
    onSearchChange,
    stage,
    onStageChange,
    tag,
    onTagChange,
}: ContatosFiltersProps) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Buscar por nome, telefone ou e-mail..."
                    value={search}
                    onChange={e => onSearchChange(e.target.value)}
                    className="text-foreground focus:border-accent focus:ring-accent/20 border-border bg-card placeholder:text-muted-foreground w-full rounded-lg border px-10 py-2.5 text-sm focus:ring-2 focus:outline-none"
                />
            </div>
            <DropdownMenu
                triggerSize="default"
                triggerClassName="min-w-45 rounded-lg border border-border bg-card px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                options={STAGE_OPTIONS.map(s => ({
                    label: s ? STAGE_LABELS[s] : 'Todos os estágios',
                    onClick: () => onStageChange(s),
                }))}
            >
                <span className="truncate">
                    {stage ? STAGE_LABELS[stage] : 'Todos os estágios'}
                </span>
            </DropdownMenu>
            <input
                type="text"
                placeholder="Tag..."
                value={tag}
                onChange={e => onTagChange(e.target.value)}
                className="text-foreground focus:border-accent focus:ring-accent/20 border-border bg-card placeholder:text-muted-foreground w-full rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:outline-none sm:w-40"
            />
        </div>
    );
}
