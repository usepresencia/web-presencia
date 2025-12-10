'use client';

import { Sidebar } from '@/components/layout/Sidebar';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-[#19130f]">
            <Sidebar />
            <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-[#19130f]">{children}</main>
        </div>
    );
}
