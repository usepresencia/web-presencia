'use client';

import { DashboardLoading } from '@/components/layout/DashboardLoading';
import { useDashboardStats } from '@/features/dashboard/api/useStats';
import { Bell, Calendar, CheckCircle, Users, XCircle } from 'lucide-react';

export function StatsCards() {
    const { data: stats, isLoading } = useDashboardStats();

    if (isLoading) {
        return <DashboardLoading />;
    }

    const cards = [
        {
            label: 'Confirmados',
            value: stats?.confirmed || 0,
            icon: CheckCircle,
            iconColor: 'text-orange-500',
            iconBg: 'bg-orange-500/10',
        },
        {
            label: 'Agendados',
            value: stats?.scheduled || 0,
            icon: Calendar,
            iconColor: 'text-blue-500',
            iconBg: 'bg-blue-500/10',
        },
        {
            label: 'Cancelados',
            value: stats?.cancelled || 0,
            icon: XCircle,
            iconColor: 'text-red-500',
            iconBg: 'bg-red-500/10',
        },
        {
            label: 'Contatos Ativos',
            value: stats?.activeContacts || 0,
            icon: Users,
            iconColor: 'text-purple-500',
            iconBg: 'bg-purple-500/10',
        },
        {
            label: 'Follow-Ups Pendentes',
            value: stats?.pendingFollowUps || 0,
            icon: Bell,
            iconColor: 'text-green-500',
            iconBg: 'bg-green-500/10',
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map(card => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.label}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]"
                    >
                        <div className={`mb-2 inline-flex rounded-lg ${card.iconBg} p-3`}>
                            <Icon className={`h-6 w-6 ${card.iconColor}`} />
                        </div>
                        <div className="mt-2">
                            <p className="text-4xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                {card.value}
                            </p>
                            <p className="mt-1 text-sm font-medium text-gray-600 dark:text-[#a8998a]">
                                {card.label}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
