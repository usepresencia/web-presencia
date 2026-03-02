/**
 * Conteúdo principal do dashboard com resumo, cards de estatísticas e listas.
 *
 * @module DashboardContent
 * @author agendaflow.com.br
 */
'use client';

import { ReceptionQueueCard } from './ReceptionQueueCard';
import { RecentAppointments } from './RecentAppointments';
import { UpcomingAppointments } from './UpcomingAppointments';
import { DashboardPeriodProvider } from '../_context/DashboardPeriodContext';
import { DailyOverviewCard } from './DailyOverviewCard';
import { DashboardHeader } from './DashboardHeader';
import { StatsCards } from './StatsCards';

export function DashboardContent() {
    return (
        <DashboardPeriodProvider>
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
