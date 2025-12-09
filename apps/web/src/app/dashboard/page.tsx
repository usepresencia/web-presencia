import { DashboardHeader } from './_components/DashboardHeader';
import { StatsCards } from './_components/StatsCards';
import { EventsSection } from './_sections/EventsSection';
import { SidebarSection } from './_sections/SidebarSection';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Dashboard - NeuroFlow',
    description: 'Painel de controle do sistema',
};

export default function DashboardPage() {
    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="mx-auto max-w-7xl p-6 space-y-6">
                    <DashboardHeader />
                    <StatsCards />
                    <div className="grid gap-6 lg:grid-cols-3">
                        <EventsSection />
                        <SidebarSection />
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
