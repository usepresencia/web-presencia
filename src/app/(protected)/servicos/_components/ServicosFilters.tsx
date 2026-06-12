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
    const currentLabel =
        STATUS_OPTIONS.find(o => o.value === statusFilter)?.label ?? 'Todos os serviços';

    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
                <Search className="text-muted-foreground absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Buscar por nome do serviço..."
                    value={searchQuery}
                    onChange={e => onSearchQueryChange(e.target.value)}
                    className="text-foreground focus:border-accent focus:ring-accent/20 border-border bg-card placeholder:text-muted-foreground w-full rounded-lg border px-10 py-2.5 text-sm focus:ring-2 focus:outline-none"
                />
            </div>
            <DropdownMenu
                triggerSize="default"
                triggerClassName="min-w-45 rounded-lg border border-border bg-card px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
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
