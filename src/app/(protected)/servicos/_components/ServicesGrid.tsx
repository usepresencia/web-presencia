/**
 * Grid de cards de serviços com filtro por busca e estado vazio.
 *
 * @module ServicesGrid
 * @author agendaflow.com.br
 */

'use client';

import type { ProfessionalServiceDTO } from '@/lib/api-client';
import { Briefcase } from 'lucide-react';
import { ServiceCard } from './ServiceCard';

function formatPrice(price: number) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(price);
}

function formatDuration(minutes: number) {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
}

interface ServicesGridProps {
    services: ProfessionalServiceDTO[];
    loading: boolean;
    searchQuery: string;
    onEdit: (service: ProfessionalServiceDTO) => void;
    onToggleActive: (service: ProfessionalServiceDTO) => void;
    onDelete: (id: string) => void;
}

export function ServicesGrid({
    services,
    loading,
    searchQuery,
    onEdit,
    onToggleActive,
    onDelete,
}: ServicesGridProps) {
    const filtered = services.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <p className="text-muted-foreground">
                    Carregando serviços...
                </p>
            </div>
        );
    }

    if (filtered.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Briefcase className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">
                    {searchQuery
                        ? 'Nenhum serviço encontrado'
                        : 'Nenhum serviço cadastrado'}
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(service => (
                <ServiceCard
                    key={service.id}
                    service={service}
                    formatPrice={formatPrice}
                    formatDuration={formatDuration}
                    onEdit={onEdit}
                    onToggleActive={onToggleActive}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
