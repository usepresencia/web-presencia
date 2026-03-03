/**
 * Cabeçalho do dashboard com saudação ao usuário e filtro de período.
 *
 * @module DashboardHeader
 * @author agendaflow.com.br
 */
'use client';

import { useAuth } from '@/lib/providers/AuthProvider';
import { PeriodFilter } from './PeriodFilter';

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
}

export function DashboardHeader() {
    const { user } = useAuth();
    const greeting = getGreeting();
    const userName = user?.name?.trim() || 'Usuário';

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-2xl font-bold text-foreground">
                    {greeting}, {userName}
                </h1>
                <p className="text-sm text-muted-foreground">
                    Este é o resumo da sua agenda
                </p>
            </div>
            <PeriodFilter />
        </div>
    );
}
