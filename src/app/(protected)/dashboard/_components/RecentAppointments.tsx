/**
 * Lista de atendimentos recentes no formato timeline do dashboard.
 *
 * @module RecentAppointments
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
import { useRecentAppointments } from '../_hooks/useRecentAppointments';
import { formatApiTime, formatApiDateLong } from '@/app/(protected)/_utils/format-api-date';
import { History } from 'lucide-react';

const LIMIT = 5;

export function RecentAppointments() {
    const { data, isLoading } = useRecentAppointments(LIMIT);
    const appointments = (data ?? []).slice(0, LIMIT);

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <DashboardTimelineCard
            title="Atendimentos recentes"
            icon={History}
            emptyMessage="Nenhum atendimento recente."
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
                                    {formatApiDateLong(apt.dateTime)}
                                    {' • '}
                                    {formatApiTime(apt.dateTime)}
                                </p>
                                <p className="mt-0.5 font-medium text-foreground">
                                    {serviceName ?? contactName ?? 'Atendimento'}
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
