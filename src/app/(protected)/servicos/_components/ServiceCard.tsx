/**
 * Card de exibição de um serviço profissional com ações de editar, ativar e excluir.
 *
 * @module ServiceCard
 * @author agendaflow.com.br
 */

'use client';

import type { ProfessionalServiceDTO } from '@/lib/api-client';
import { Clock, Edit, Eye, Trash2 } from 'lucide-react';
import { getOptimizedImageUrl } from '../_utils/cloudinary';

interface ServiceCardProps {
    service: ProfessionalServiceDTO;
    formatPrice: (price: number) => string;
    formatDuration: (minutes: number) => string;
    onEdit: (service: ProfessionalServiceDTO) => void;
    onToggleActive: (service: ProfessionalServiceDTO) => void;
    onDelete: (id: string) => void;
}

export function ServiceCard({
    service,
    formatPrice,
    formatDuration,
    onEdit,
    onToggleActive,
    onDelete,
}: ServiceCardProps) {
    return (
        <div className="group border-primary/15 bg-card relative overflow-hidden rounded-xl border shadow-sm">
            {service.imageUrl && (
                <div className="relative h-48 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={getOptimizedImageUrl(service.imageUrl, { width: 600 })}
                        alt={service.name}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
            )}

            <div className="p-6">
                <div className="mb-4 flex items-start gap-3">
                    <div className="flex-1">
                        <h3 className="text-foreground text-lg font-semibold">{service.name}</h3>
                    </div>
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                    <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                            service.isActive
                                ? 'bg-accent/10 text-accent'
                                : 'bg-muted text-muted-foreground'
                        }`}
                    >
                        {service.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                </div>

                {service.description && (
                    <p className="text-muted-foreground mb-4 text-sm">{service.description}</p>
                )}

                <div className="border-primary/15 mb-4 flex items-center justify-between border-t pt-4">
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4" />
                        <span>{formatDuration(service.durationMinutes)}</span>
                    </div>
                    <div className="text-foreground text-lg font-semibold">
                        {formatPrice(service.price)}
                    </div>
                </div>

                <div className="border-primary/15 flex items-center justify-end gap-2 border-t pt-4">
                    <button
                        type="button"
                        onClick={() => onToggleActive(service)}
                        className={`rounded-lg p-2 transition-colors ${
                            service.isActive
                                ? 'bg-accent/10 text-accent hover:opacity-90'
                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                        title={service.isActive ? 'Desativar serviço' : 'Ativar serviço'}
                    >
                        <Eye className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onEdit(service)}
                        className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg p-2 transition-colors"
                        title="Editar"
                    >
                        <Edit className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(service.id)}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg p-2 transition-colors"
                        title="Excluir"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
