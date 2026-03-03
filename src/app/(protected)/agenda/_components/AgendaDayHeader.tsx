/**
 * Cabeçalho do dia selecionado na agenda com título, contagem e filtro por status.
 *
 * @module AgendaDayHeader
 * @author agendaflow.com.br
 */
'use client';

import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Filter } from 'lucide-react';
import type { AgendaFilter } from '../_hooks/useAgendaDay';
import { getAgendaDayTitle } from '../_utils/agenda';

const FILTER_OPTIONS: { value: AgendaFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'pending', label: 'Pendentes' },
    { value: 'confirmed', label: 'Confirmados' },
    { value: 'finalized', label: 'Finalizados' },
    { value: 'cancelled', label: 'Cancelados' },
];

interface AgendaDayHeaderProps {
    date: Date;
    count: number;
    filter: AgendaFilter;
    onFilterChange: (filter: AgendaFilter) => void;
}

export function AgendaDayHeader({ date, count, filter, onFilterChange }: AgendaDayHeaderProps) {
    const title = getAgendaDayTitle(date);
    const currentOption = FILTER_OPTIONS.find(o => o.value === filter);

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <h2 className="text-foreground text-xl font-bold">{title}</h2>
                <p className="text-muted-foreground mt-1 text-sm">
                    {count === 0
                        ? 'Nenhum agendamento previsto para o dia.'
                        : `${count} agendamento${count !== 1 ? 's' : ''} previsto${count !== 1 ? 's' : ''} para o dia.`}
                </p>
            </div>
            <div className="w-full sm:w-auto sm:shrink-0">
                <DropdownMenu
                    triggerSize="default"
                    triggerClassName="w-full min-w-0 rounded-lg border border-input bg-card px-4 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-48"
                    options={FILTER_OPTIONS.map(opt => ({
                        label: opt.label,
                        onClick: () => onFilterChange(opt.value),
                    }))}
                >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Filter className="h-4 w-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-center">
                            {currentOption?.label ?? 'Todos'}
                        </span>
                    </div>
                </DropdownMenu>
            </div>
        </div>
    );
}
