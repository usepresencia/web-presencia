/**
 * Métricas Presencia no topo do painel Meu Perfil.
 * Usa GET /presencia/metrics (noShowRate, avgTimeToBookMinutes, bookingCompletionRate, triggerConversionRate).
 *
 * @module MeuPerfilMetrics
 * @author agendaflow.com.br
 */
'use client';

import { getPresenciaMetricsAction } from '@/actions/presencia';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { useQuery } from '@tanstack/react-query';
import { endOfDay, endOfMonth, format, startOfDay, startOfMonth, subDays } from 'date-fns';
import { AlertCircle, CheckCircle2, ChevronDown, Clock, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';

type PeriodOption = 'today' | '7days' | '15days' | 'month';

const PERIOD_OPTIONS: { value: PeriodOption; label: string }[] = [
    { value: 'today', label: 'Hoje' },
    { value: '7days', label: 'Últimos 7 dias' },
    { value: '15days', label: 'Últimos 15 dias' },
    { value: 'month', label: 'Este mês' },
];

function getDateRange(period: PeriodOption): { dateFrom: string; dateTo: string } {
    const today = new Date();
    switch (period) {
        case 'today':
            return {
                dateFrom: format(startOfDay(today), 'yyyy-MM-dd'),
                dateTo: format(endOfDay(today), 'yyyy-MM-dd'),
            };
        case '7days': {
            const from = subDays(today, 6);
            return {
                dateFrom: format(startOfDay(from), 'yyyy-MM-dd'),
                dateTo: format(endOfDay(today), 'yyyy-MM-dd'),
            };
        }
        case '15days': {
            const from = subDays(today, 14);
            return {
                dateFrom: format(startOfDay(from), 'yyyy-MM-dd'),
                dateTo: format(endOfDay(today), 'yyyy-MM-dd'),
            };
        }
        case 'month':
            return {
                dateFrom: format(startOfMonth(today), 'yyyy-MM-dd'),
                dateTo: format(endOfMonth(today), 'yyyy-MM-dd'),
            };
        default:
            return {
                dateFrom: format(startOfDay(today), 'yyyy-MM-dd'),
                dateTo: format(endOfDay(today), 'yyyy-MM-dd'),
            };
    }
}

function formatRate(rate: number): string {
    return `${Math.round(rate * 100)}%`;
}

export function MeuPerfilMetrics() {
    const [period, setPeriod] = useState<PeriodOption>('month');

    const { dateFrom, dateTo } = useMemo(() => getDateRange(period), [period]);

    const { data: metrics, isLoading } = useQuery({
        queryKey: ['presencia', 'metrics', dateFrom, dateTo],
        queryFn: () => getPresenciaMetricsAction({ dateFrom, dateTo }),
    });

    const periodLabel = PERIOD_OPTIONS.find(o => o.value === period)?.label ?? 'Este mês';

    if (isLoading) {
        return (
            <div className="mb-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-foreground text-lg font-semibold">Métricas Presencia</h3>
                    <DropdownMenu
                        hideChevron
                        triggerSize="default"
                        triggerClassName="w-45 border border-input bg-background"
                        options={PERIOD_OPTIONS.map(opt => ({
                            label: opt.label,
                            onClick: () => setPeriod(opt.value),
                        }))}
                    >
                        <>
                            <span className="truncate">{periodLabel}</span>
                            <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-70" />
                        </>
                    </DropdownMenu>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className="border-primary/15 bg-card h-24 animate-pulse rounded-xl border"
                        />
                    ))}
                </div>
            </div>
        );
    }

    const cards = [
        {
            label: 'Taxa no-show',
            value: metrics != null ? formatRate(metrics.noShowRate) : '—',
            icon: AlertCircle,
            iconColor: 'text-destructive',
            iconBg: 'bg-destructive/10',
        },
        {
            label: 'Tempo médio até agendar',
            value:
                metrics?.avgTimeToBookMinutes != null
                    ? `${Math.round(metrics.avgTimeToBookMinutes)} min`
                    : '—',
            icon: Clock,
            iconColor: 'text-info',
            iconBg: 'bg-info/10',
        },
        {
            label: 'Taxa conclusão agendamentos',
            value: metrics != null ? formatRate(metrics.bookingCompletionRate) : '—',
            icon: CheckCircle2,
            iconColor: 'text-success',
            iconBg: 'bg-success/10',
        },
        {
            label: 'Taxa conversão triggers',
            value: metrics != null ? formatRate(metrics.triggerConversionRate) : '—',
            icon: Zap,
            iconColor: 'text-accent',
            iconBg: 'bg-accent/10',
        },
    ];

    return (
        <div className="mb-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-foreground text-lg font-semibold">Métricas Presencia</h3>
                <DropdownMenu
                    hideChevron
                    triggerSize="default"
                    triggerClassName="w-45 border border-input bg-background"
                    options={PERIOD_OPTIONS.map(opt => ({
                        label: opt.label,
                        onClick: () => setPeriod(opt.value),
                    }))}
                >
                    <>
                        <span className="truncate">{periodLabel}</span>
                        <ChevronDown className="ml-1 h-4 w-4 shrink-0 opacity-70" />
                    </>
                </DropdownMenu>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {cards.map(card => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="border-primary/15 bg-card rounded-xl border p-4 shadow-sm"
                        >
                            <div className={`mb-2 inline-flex rounded-lg ${card.iconBg} p-2`}>
                                <Icon className={`h-5 w-5 ${card.iconColor}`} />
                            </div>
                            <p className="text-foreground text-2xl font-bold">{card.value}</p>
                            <p className="text-muted-foreground text-sm font-medium">
                                {card.label}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
