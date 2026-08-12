/**
 * Lista de atendimentos recentes no formato timeline do dashboard.
 *
 * @module RecentAppointments
 * @author presencia.com.br
 */
'use client';

import type { ProfessionalAppointmentDTO } from '@/api/appointments';
import { formatApiDateLong, formatApiTime } from '@/app/(protected)/_utils/format-api-date';
import { History } from 'lucide-react';
import { useRecentAppointments } from '../_hooks/useRecentAppointments';
import { AppointmentStatusBadge } from './AppointmentStatusBadge';
import { DashboardError } from './DashboardError';
import { DashboardLoading } from './DashboardLoading';
import { DashboardTimelineCard, TimelineItem } from './DashboardTimelineCard';

const LIMIT = 5;

export function RecentAppointments() {
    const { data, isLoading, isError, refetch } = useRecentAppointments(LIMIT);
    const appointments = (data ?? []).slice(0, LIMIT);

    if (isLoading) {
        return <DashboardLoading />;
    }
    if (isError) {
        return <DashboardError onRetry={() => refetch()} />;
    }

    return (
        <DashboardTimelineCard
            title="Atendimentos recentes"
            icon={History}
            emptyMessage="Nenhum atendimento recente."
            isEmpty={appointments.length === 0}
        >
            <div className="border-accent/30 relative border-l-2 pl-4">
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
                                <p className="text-muted-foreground text-xs">
                                    {formatApiDateLong(apt.dateTime)}
                                    {' • '}
                                    {formatApiTime(apt.dateTime)}
                                </p>
                                <p className="text-foreground mt-0.5 font-medium">
                                    {serviceName ?? contactName ?? 'Atendimento'}
                                </p>
                                <p className="text-muted-foreground mt-0.5 text-sm">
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
