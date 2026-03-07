/**
 * Conteúdo principal do dashboard com resumo, cards de estatísticas e listas.
 *
 * @module DashboardContent
 * @author agendaflow.com.br
 */
'use client';

import { DashboardPeriodProvider } from '../_context/DashboardPeriodContext';
import { DailyOverviewCard } from './DailyOverviewCard';
import { DashboardHeader } from './DashboardHeader';
import { RecentAppointments } from './RecentAppointments';
import { ReceptionQueueCard } from './ReceptionQueueCard';
import { StatsCards } from './StatsCards';
import { UpcomingAppointments } from './UpcomingAppointments';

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
