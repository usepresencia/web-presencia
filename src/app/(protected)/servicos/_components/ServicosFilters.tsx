/**
 * Filtros da página de serviços: busca por nome e status ativo/inativo.
 *
 * @module ServicosFilters
 * @author agendaflow.com.br
 */

'use client';

import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Search } from 'lucide-react';

type StatusFilter = 'all' | 'active' | 'inactive';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Todos os serviços' },
    { value: 'active', label: 'Ativos' },
    { value: 'inactive', label: 'Inativos' },
];

interface ServicosFiltersProps {
    searchQuery: string;
    onSearchQueryChange: (value: string) => void;
    statusFilter: StatusFilter;
    onStatusFilterChange: (value: StatusFilter) => void;
}

export function ServicosFilters({
    searchQuery,
    onSearchQueryChange,
    statusFilter,
    onStatusFilterChange,
}: ServicosFiltersProps) {
    const currentLabel = STATUS_OPTIONS.find(o => o.value === statusFilter)?.label ?? 'Todos os serviços';

    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Buscar por nome do serviço..."
                    value={searchQuery}
                    onChange={e => onSearchQueryChange(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-10 py-2.5 text-sm text-foreground placeholder-gray-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
            </div>
            <DropdownMenu
                triggerSize="default"
                triggerClassName="min-w-[180px] rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                options={STATUS_OPTIONS.map(o => ({
                    label: o.label,
                    onClick: () => onStatusFilterChange(o.value),
                }))}
            >
                <span className="truncate">{currentLabel}</span>
            </DropdownMenu>
        </div>
    );
}
