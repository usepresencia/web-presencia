/**
 * Card de exibição de um agendamento com dados do cliente, serviço, horário e status.
 *
 * @module AppointmentCard
 * @author agendaflow.com.br
 */
'use client';

import { AppointmentStatusBadge } from '@/app/(protected)/dashboard/_components/AppointmentStatusBadge';
import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
import { formatApiTime } from '@/app/(protected)/_utils/format-api-date';
import { Clock, Timer } from 'lucide-react';

function getAppointmentDetails(apt: ProfessionalAppointmentDTO) {
    return {
        serviceName: apt.serviceName,
        clientName: apt.clientName,
        contactName: apt.contactName,
        priceCents: apt.priceCents,
        durationMinutes: apt.durationMinutes,
    };
}

function getInitials(name: string | null | undefined): string {
    if (!name || !name.trim()) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        const first = parts[0][0] ?? '';
        const last = parts[parts.length - 1][0] ?? '';
        return (first + last).toUpperCase().slice(0, 2);
    }
    return (name[0] ?? '?').toUpperCase().slice(0, 2);
}

function formatTime(dateTime: string): string {
    return formatApiTime(dateTime);
}

/** Igual a UpcomingAppointments e RecentAppointments: preço em centavos (priceCents). */
function formatPrice(priceCents: number | null | undefined): string {
    if (priceCents == null) return '—';
    return `R$ ${(priceCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function formatDuration(minutes: number | null | undefined): string {
    if (minutes == null || minutes < 1) return '—';
    if (minutes < 60) return `${minutes} min`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

interface AppointmentCardProps {
    appointment: ProfessionalAppointmentDTO;
    onSelect: () => void;
}

export function AppointmentCard({ appointment, onSelect }: AppointmentCardProps) {
    const { serviceName, clientName, contactName, priceCents, durationMinutes } =
        getAppointmentDetails(appointment);
    const displayName = clientName ?? contactName ?? 'Cliente';
    const displayService = serviceName ?? 'Serviço';
    const duration = durationMinutes ?? 60;
    const initials = getInitials(displayName);

    return (
        <button
            type="button"
            onClick={onSelect}
            className="w-full rounded-xl border border-primary/15 bg-card p-4 text-left shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
            <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                    {initials}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{displayName}</p>
                    <p className="text-sm text-muted-foreground">{displayService}</p>
                    <div className="mt-2 flex flex-nowrap items-center gap-3 text-xs text-muted-foreground sm:flex-wrap sm:text-sm">
                        <span className="flex shrink-0 items-center gap-1">
                            <Clock className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            {formatTime(appointment.dateTime)}
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                            <Timer className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            {formatDuration(duration)}
                        </span>
                        <span className="min-w-0 shrink-0 truncate">
                            {formatPrice(priceCents)}
                        </span>
                    </div>
                    {appointment.notes?.trim() ? (
                        <p className="mt-2 rounded-lg bg-muted/50 px-2 py-1.5 text-xs text-muted-foreground">
                            {appointment.notes.trim()}
                        </p>
                    ) : null}
                </div>
                <div className="shrink-0">
                    <AppointmentStatusBadge status={appointment.status} />
                </div>
            </div>
        </button>
    );
}
