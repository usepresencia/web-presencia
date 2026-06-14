'use client';

import { DashboardPeriodProvider } from '../_context/DashboardPeriodContext';
import { useDashboardStream } from '../_hooks/useDashboardStream';
import { DailyOverviewCard } from './DailyOverviewCard';
import { DashboardHeader } from './DashboardHeader';
import { RecentAppointments } from './RecentAppointments';
import { ReceptionQueueCard } from './ReceptionQueueCard';
import { StatsCards } from './StatsCards';
import { UpcomingAppointments } from './UpcomingAppointments';

function DashboardStreamConnector() {
    useDashboardStream();
    return null;
}

export function DashboardContent() {
    return (
        <DashboardPeriodProvider>
            <DashboardStreamConnector />
            <div className="mx-auto max-w-7xl space-y-6 p-6">
                <DashboardHeader />
                <StatsCards />
                <div className="grid gap-6 lg:grid-cols-2">
                    <DailyOverviewCard />
                    <UpcomingAppointments />
                    <RecentAppointments />
                    <ReceptionQueueCard />
                </div>
            </div>
        </DashboardPeriodProvider>
    );
}
