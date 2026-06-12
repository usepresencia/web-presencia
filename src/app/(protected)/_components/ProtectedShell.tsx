'use client';

import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';

interface ProtectedShellProps {
    children: ReactNode;
}

export function ProtectedShell({ children }: ProtectedShellProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    return (
        <div className="bg-card flex h-screen flex-col overflow-hidden md:flex-row">
            <Sidebar
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                onMobileClose={() => setMobileOpen(false)}
            />
            <div className="bg-muted md:border-primary/5 flex min-w-0 flex-1 flex-col overflow-hidden md:relative md:z-10 md:rounded-l-4xl md:border-l md:shadow-xl">
                <main className="bg-muted flex-1 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}
