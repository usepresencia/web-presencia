'use client';

import type { AutomationActivityEventDTO } from '@/api/stats';
import { formatOccurredAt } from '@/app/(protected)/_utils/format-api-date';
import { AnimatePresence, motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { useAutomationActivity } from '../_hooks/useAutomationActivity';
import { DashboardLoading } from './DashboardLoading';
import { DashboardTimelineCard } from './DashboardTimelineCard';

const MAX_ITEMS = 10;

function stableKey(event: AutomationActivityEventDTO, index: number): string {
    return event.id ?? `${event.occurredAt}-${index}`;
}

export function ReceptionQueueCard() {
    const { automationActivity, isLoading } = useAutomationActivity();
    const events = (automationActivity ?? []).slice(0, MAX_ITEMS);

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
            <div className="border-accent/30 relative overflow-hidden border-l-2 pl-4">
                <AnimatePresence initial={false}>
                    {events.map((event, index) => (
                        <motion.div
                            layout
                            key={stableKey(event, index)}
                            initial={{ opacity: 0, x: -10, height: 0, marginBottom: 0 }}
                            animate={{ opacity: 1, x: 0, height: 'auto', marginBottom: 20 }}
                            exit={{ opacity: 0, x: 10, height: 0, marginBottom: 0 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            className="relative -left-[23px] flex gap-3 last:mb-0"
                        >
                            <div
                                className="border-primary/30 bg-card mt-1.5 h-3 w-3 shrink-0 rounded-full border-2"
                                aria-hidden
                            />
                            <div className="min-w-0 flex-1 pt-0.5">
                                <p className="text-muted-foreground text-xs">
                                    {formatOccurredAt(event.occurredAt)}
                                </p>
                                <p className="text-foreground mt-0.5 font-medium">
                                    {event.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </DashboardTimelineCard>
    );
}
