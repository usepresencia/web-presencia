/**
 * Badge de status do agendamento (pendente, confirmado, finalizado, cancelado).
 *
 * @module AppointmentStatusBadge
 * @author agendaflow.com.br
 */
'use client';

import { Badge } from '@/lib/ui/badge';

const STATUS_LABELS: Record<string, string> = {
    pending: 'Agendado',
    scheduled: 'Agendado',
    confirmed: 'Confirmado',
    finalized: 'Finalizado',
    cancelled: 'Cancelado',
};

const STATUS_VARIANT = [
    'pending',
    'confirmed',
    'finalized',
    'cancelled',
] as const;
type StatusVariant = (typeof STATUS_VARIANT)[number];

function isStatusVariant(status: string): status is StatusVariant {
    return STATUS_VARIANT.includes(status as StatusVariant);
}

/** Mapeia status do backend para variante de estilo (scheduled = pending). */
function toVariant(status: string): StatusVariant | 'neutral' {
    if (status === 'scheduled') return 'pending';
    return isStatusVariant(status) ? status : 'neutral';
}

/**
 * Badge de status do agendamento (pending, scheduled, confirmed, finalized, cancelled).
 * @param status - Status retornado pelo backend (ex.: "pending", "confirmed").
 */
export function AppointmentStatusBadge({ status }: { status: string }) {
    const label = STATUS_LABELS[status] ?? status;
    const variant = toVariant(status);

    return (
        <Badge variant={variant} className="w-28 shrink-0">
            {label}
        </Badge>
    );
}
