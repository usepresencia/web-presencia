/**
 * Card que lista os próximos atendimentos agendados do profissional.
 *
 * @module UpcomingAppointments
 * @author agendaflow.com.br
 */
'use client';

import { AppointmentStatusBadge } from './AppointmentStatusBadge';
import {
    DashboardTimelineCard,
    TimelineItem,
} from './DashboardTimelineCard';
import { DashboardLoading } from './DashboardLoading';
import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
import { useUpcomingAppointments } from '../_hooks/useUpcomingAppointments';
import { formatApiTime, formatApiDateShort } from '@/app/(protected)/_utils/format-api-date';
import { CalendarClock } from 'lucide-react';

const LIMIT = 5;

export function UpcomingAppointments() {
    const { data, isLoading } = useUpcomingAppointments(LIMIT);
    const appointments = (data ?? []).slice(0, LIMIT);

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <DashboardTimelineCard
            title="Próximos atendimentos"
            icon={CalendarClock}
            emptyMessage="Nenhum atendimento agendado."
            isEmpty={appointments.length === 0}
        >
            <div className="relative border-l-2 border-accent/30 pl-4">
                {appointments.map((apt: ProfessionalAppointmentDTO) => {
                    const { serviceName, contactName, priceCents } = apt;
                    const valueFormatted =
                        priceCents != null
                            ? `R$ ${(priceCents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                            : null;
                    return (
                        <TimelineItem
                            key={apt.id}
                            trailing={<AppointmentStatusBadge status={apt.status} />}
                        >
                            <>
                                <p className="text-xs text-muted-foreground">
                                    {formatApiDateShort(apt.dateTime)}
                                    {' • '}
                                    {formatApiTime(apt.dateTime)}
                                </p>
                                <p className="mt-0.5 font-medium text-foreground">
                                    {serviceName ?? contactName ?? 'Agendamento'}
                                </p>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    {contactName ? `por ${contactName}` : ''}
                                    {contactName && valueFormatted ? ' • ' : ''}
                                    {valueFormatted ?? ''}
                                </p>
                            </>
                        </TimelineItem>
                    );
                })}
            </div>
        </DashboardTimelineCard>
    );
}
