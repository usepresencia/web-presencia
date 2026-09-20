'use client';

import { AnimatedNumber } from '@/lib/ui/animated-number';
import { Banknote } from 'lucide-react';
import { useDashboardPeriod } from '../_context/DashboardPeriodContext';
import { useProfessionalAppointmentStats } from '../_hooks/useProfessionalAppointmentStats';
import { DashboardError } from './DashboardError';

function isSingleDay(dateFrom: string, dateTo: string): boolean {
    return dateFrom.slice(0, 10) === dateTo.slice(0, 10);
}

function formatHours(hours: number): string {
    if (hours === 0) return '0 h';
    const h = Math.floor(hours);
    const min = Math.round((hours - h) * 60);
    if (min === 0) return `${h} h`;
    return `${h}h ${min}min`;
}

export function DailyOverviewCard() {
    const { periodDisplayLabel, dateFrom, dateTo } = useDashboardPeriod();
    const { data: stats, isLoading, isError, refetch } = useProfessionalAppointmentStats();

    if (isLoading) {
        return (
            <div className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm">
                <div className="bg-muted mb-4 h-6 w-48 animate-pulse rounded" />
                <div className="bg-muted mb-2 h-4 w-full animate-pulse rounded" />
                <div className="bg-muted mb-4 h-6 w-full animate-pulse rounded" />
                <div className="bg-muted h-5 w-32 animate-pulse rounded" />
            </div>
        );
    }
    if (isError) {
        return <DashboardError onRetry={() => refetch()} />;
    }

    const singleDay = isSingleDay(dateFrom, dateTo);
    const remainingHours = stats?.remainingHours ?? 0;
    const revenueValue = (stats?.estimatedRevenueCents ?? 0) / 100;

    return (
        <div className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm">
            <h3 className="text-foreground mb-6 text-lg font-semibold capitalize">
                {periodDisplayLabel}
            </h3>
            <div className="text-muted-foreground mb-4 flex items-center justify-between text-sm">
                <span>Horas restantes: {formatHours(remainingHours)}</span>
            </div>
            <div className="text-foreground flex items-center gap-2">
                <Banknote className="text-muted-foreground h-5 w-5" />
                <span className="text-sm font-medium">
                    {singleDay ? 'Previsto hoje' : 'Previsto no período'}: R${' '}
                    <AnimatedNumber
                        value={revenueValue}
                        options={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                    />
                </span>
            </div>
        </div>
    );
}
