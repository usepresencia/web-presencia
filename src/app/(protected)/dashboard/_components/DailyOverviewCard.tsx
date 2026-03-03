/**
 * Card de visão geral do período com horas ocupadas/disponíveis e receita prevista.
 *
 * @module DailyOverviewCard
 * @author agendaflow.com.br
 */
'use client';

import { Banknote } from 'lucide-react';
import { useDashboardPeriod } from '../_context/DashboardPeriodContext';
import { useProfessionalAppointmentStats } from '../_hooks/useProfessionalAppointmentStats';

function isSingleDay(dateFrom: string, dateTo: string): boolean {
    return dateFrom.slice(0, 10) === dateTo.slice(0, 10);
}

/** Formata horas decimais para exibição (ex.: 1.5 → "1h 30min") */
function formatHours(hours: number): string {
    if (hours === 0) return '0 h';
    const h = Math.floor(hours);
    const min = Math.round((hours - h) * 60);
    if (min === 0) return `${h} h`;
    return `${h}h ${min}min`;
}

export function DailyOverviewCard() {
    const { periodDisplayLabel, dateFrom, dateTo } = useDashboardPeriod();
    const { data: stats, isLoading } = useProfessionalAppointmentStats();

    const singleDay = isSingleDay(dateFrom, dateTo);
    const remainingHours = stats?.remainingHours ?? 0;
    const revenueCents = stats?.estimatedRevenueCents ?? 0;
    const revenueFormatted = (revenueCents / 100).toLocaleString('pt-BR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });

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
                    {singleDay ? 'Previsto hoje' : 'Previsto no período'}: R$ {revenueFormatted}
                </span>
            </div>
        </div>
    );
}
