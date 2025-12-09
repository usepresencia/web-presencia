'use client';

import { DashboardLoading } from '@/components/layout/DashboardLoading';
import type { FollowUpDTO } from '@eiaction/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Bell } from 'lucide-react';
import { useUpcomingFollowUps } from '../api/useFollowUps';

const priorityColors: Record<FollowUpDTO['priority'], string> = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
};

const priorityLabels: Record<FollowUpDTO['priority'], string> = {
    low: 'low',
    medium: 'medium',
    high: 'high',
};

export function UpcomingFollowUps() {
    const { data: followUps, isLoading } = useUpcomingFollowUps(5);

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-[#261e19] dark:bg-[#201713]">
            <div className="mb-6 flex items-center gap-2">
                <Bell className="h-5 w-5 text-gray-700 dark:text-[#a8998a]" />
                <h3 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                    Próximos Follow-Ups
                </h3>
            </div>
            <div className="space-y-4">
                {followUps?.map(followUp => (
                    <div
                        key={followUp.id}
                        className="border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-[#261e19]"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-[#2e241f] capitalize dark:text-[#F6F2EE]">
                                    {followUp.title}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-[#a8998a]">
                                    <span className="mr-1">👤</span>
                                    {followUp.contactName}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                    <span className="mr-1">📅</span>
                                    {format(new Date(followUp.date), "dd 'de' MMM", {
                                        locale: ptBR,
                                    })}
                                </p>
                            </div>
                            <span
                                className={`rounded-full px-2 py-1 text-xs font-medium ${priorityColors[followUp.priority]}`}
                            >
                                {priorityLabels[followUp.priority]}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
