'use client';

import { DashboardLoading } from '@/components/layout/DashboardLoading';
import type { EventDTO } from '@eiaction/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar } from 'lucide-react';
import { useRecentEvents } from '../api/useEvents';

const statusColors: Record<EventDTO['status'], string> = {
    confirmed: 'bg-green-100 text-green-800',
    scheduled: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
};

const statusLabels: Record<EventDTO['status'], string> = {
    confirmed: 'completed',
    scheduled: 'scheduled',
    cancelled: 'completed',
};

export function RecentEvents() {
    const { data: events, isLoading } = useRecentEvents(5);

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-[#261e19] dark:bg-[#201713]">
            <h3 className="mb-6 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                Eventos Recentes
            </h3>
            <div className="space-y-4">
                {events?.map(event => (
                    <div
                        key={event.id}
                        className="flex items-start gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-[#261e19]"
                    >
                        <div className="rounded-lg bg-orange-50 p-3 dark:bg-orange-900/20">
                            <Calendar className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-[#2e241f] dark:text-[#F6F2EE]">
                                {event.title}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-[#a8998a]">
                                <span className="mr-1">👤</span>
                                {event.attendee}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                <span className="mr-1">📅</span>
                                {format(new Date(event.date), "dd 'de' MMM 'de' yyyy '•' HH:mm", {
                                    locale: ptBR,
                                })}
                            </p>
                        </div>
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[event.status]}`}
                        >
                            {statusLabels[event.status]}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
