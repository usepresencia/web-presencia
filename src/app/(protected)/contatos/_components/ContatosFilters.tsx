/**
 * Filtros de busca, estágio e tag para a lista de contatos.
 *
 * @module ContatosFilters
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalContactStage } from '@/lib/api-client';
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
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Buscar por nome, telefone ou e-mail..."
                    value={search}
                    onChange={e => onSearchChange(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-10 py-2.5 text-sm text-foreground placeholder-gray-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
            </div>
            <DropdownMenu
                triggerSize="default"
                triggerClassName="min-w-[180px] rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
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
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-foreground placeholder-gray-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-40"
            />
        </div>
    );
}
