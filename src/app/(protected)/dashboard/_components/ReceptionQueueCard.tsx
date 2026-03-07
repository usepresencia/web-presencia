/**
 * Card que exibe a fila de recepção com atividades recentes de automação.
 *
 * @module ReceptionQueueCard
 * @author agendaflow.com.br
 */
'use client';

import { formatOccurredAt } from '@/app/(protected)/_utils/format-api-date';
import { Inbox } from 'lucide-react';
import { useAutomationActivity } from '../_hooks/useAutomationActivity';
import { DashboardLoading } from './DashboardLoading';
import { DashboardTimelineCard, TimelineItem } from './DashboardTimelineCard';

export function ReceptionQueueCard() {
    const { automationActivity, isLoading } = useAutomationActivity();
    const events = automationActivity ?? [];

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <DashboardTimelineCard
            title="Minha recepção"
            icon={Inbox}
            emptyMessage="Nenhuma atividade recente"
            isEmpty={events.length === 0}
        >
            <div className="border-accent/30 relative border-l-2 pl-4">
                {events.map((event, index) => (
                    <TimelineItem key={event.id ?? `activity-${index}`}>
                        <>
                            <p className="text-muted-foreground text-xs">
                                {formatOccurredAt(event.occurredAt)}
                            </p>
                            <p className="text-foreground mt-0.5 font-medium">
                                {event.description}
                            </p>
                        </>
                    </TimelineItem>
                ))}
            </div>
        </DashboardTimelineCard>
    );
}
