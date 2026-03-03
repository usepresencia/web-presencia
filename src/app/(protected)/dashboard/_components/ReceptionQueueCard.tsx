/**
 * Card que exibe a fila de recepção com atividades recentes de automação.
 *
 * @module ReceptionQueueCard
 * @author agendaflow.com.br
 */
'use client';

import {
    DashboardTimelineCard,
    TimelineItem,
} from './DashboardTimelineCard';
import { DashboardLoading } from './DashboardLoading';
import { useAutomationActivity } from '../_hooks/useAutomationActivity';
import { formatOccurredAt } from '@/app/(protected)/_utils/format-api-date';
import { Inbox } from 'lucide-react';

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
            <div className="relative border-l-2 border-accent/30 pl-4">
                {events.map((event, index) => (
                    <TimelineItem key={event.id ?? `activity-${index}`}>
                        <>
                            <p className="text-xs text-muted-foreground">
                                {formatOccurredAt(event.occurredAt)}
                            </p>
                            <p className="mt-0.5 font-medium text-foreground">
                                {event.description}
                            </p>
                        </>
                    </TimelineItem>
                ))}
            </div>
        </DashboardTimelineCard>
    );
}
