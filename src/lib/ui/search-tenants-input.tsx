/**
 * Input de busca/filtro para lista de tenants
 * Reutilizável em múltiplos locais (login, sidebar, etc.)
 *
 * @module SearchTenantsInput
 * @author agendaflow.com.br
 */

import { Search } from 'lucide-react';

interface SearchTenantsInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function SearchTenantsInput({
    value,
    onChange,
    placeholder = 'Filtrar tenants...',
}: SearchTenantsInputProps) {
    return (
        <div className="bg-muted border-border/30 focus-within:ring-primary/50 flex items-center rounded-lg border px-3 py-1.5 focus-within:ring-1">
            <Search className="text-muted-foreground mr-2 h-4 w-4" />
            <input
                className="w-full bg-transparent text-sm focus:outline-none"
                placeholder={placeholder}
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </div>
    );
}
