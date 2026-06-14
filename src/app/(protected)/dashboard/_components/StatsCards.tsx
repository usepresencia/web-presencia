'use client';

import { AnimatedNumber } from '@/lib/ui/animated-number';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle, CheckCircle2, XCircle } from 'lucide-react';
import { useProfessionalAppointmentStats } from '../_hooks/useProfessionalAppointmentStats';
import { DashboardLoading } from './DashboardLoading';

export function StatsCards() {
    const { data: stats, isLoading } = useProfessionalAppointmentStats();

    if (isLoading) {
        return <DashboardLoading />;
    }

    const cards = [
        {
            label: 'Agendados',
            value: stats?.pending ?? 0,
            icon: Calendar,
            iconColor: 'text-info',
            iconBg: 'bg-info/10',
        },
        {
            label: 'Confirmados',
            value: stats?.confirmed ?? 0,
            icon: CheckCircle,
            iconColor: 'text-accent',
            iconBg: 'bg-accent/10',
        },
        {
            label: 'Finalizados',
            value: stats?.finalized ?? 0,
            icon: CheckCircle2,
            iconColor: 'text-success',
            iconBg: 'bg-success/10',
        },
        {
            label: 'Cancelados',
            value: stats?.cancelled ?? 0,
            icon: XCircle,
            iconColor: 'text-destructive',
            iconBg: 'bg-destructive/10',
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(card => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.label}
                        className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm"
                    >
                        <div className={`mb-2 inline-flex rounded-lg ${card.iconBg} p-3`}>
                            <Icon className={`h-6 w-6 ${card.iconColor}`} />
                        </div>
                        <div className="mt-2">
                            <AnimatePresence mode="popLayout">
                                <motion.p
                                    key={`${card.label}-${card.value}`}
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 8 }}
                                    transition={{ duration: 0.3 }}
                                    className="text-foreground text-4xl font-bold"
                                >
                                    <AnimatedNumber
                                        value={card.value}
                                        options={{ maximumFractionDigits: 0 }}
                                    />
                                </motion.p>
                            </AnimatePresence>
                            <p className="text-muted-foreground mt-1 text-sm font-medium">
                                {card.label}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
