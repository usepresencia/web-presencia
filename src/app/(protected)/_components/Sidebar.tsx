/**
 * Barra lateral de navegação com menu, seletor de tenant, perfil e suporte mobile.
 * Usa primitivos de src/lib/ui/sidebar (colapsável no desktop, overlay no mobile).
 *
 * @module Sidebar
 * @author agendaflow.com.br
 */
'use client';

import { useAuth } from '@/lib/providers/AuthProvider';
import type { Tenant } from '@/lib/auth/auth.types';
import {
    Sidebar as SidebarPrimitive,
    SidebarBody,
    SidebarLink,
    useSidebar,
    type SidebarLinkConfig,
} from '@/lib/ui/sidebar';
import { useQueryClient } from '@tanstack/react-query';
import type { LucideIcon } from 'lucide-react';
import {
    Briefcase,
    Calendar,
    CalendarDays,
    ChevronDown,
    LayoutDashboard,
    LogOut,
    Settings,
    Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/ui/_utils/cn';

function getTenantId(t: Tenant): string {
    return t.tenantId ?? t.id;
}

function getTenantLabel(t: Tenant): string {
    return t.tenantName ?? t.name ?? t.tenantSlug ?? t.id;
}

type MenuItemIcon = { icon: LucideIcon } | { iconSrc: string };

const menuItems: {
    section: string;
    items: ({ label: string; href: string } & MenuItemIcon)[];
}[] = [
        {
            section: 'PRINCIPAL',
            items: [
                { icon: LayoutDashboard, label: 'Minha agenda', href: '/dashboard' },
                { iconSrc: '/icon-logo-presencia-v1.0.png', label: 'Presencia', href: '/presencia' },
                { icon: Users, label: 'Contatos', href: '/contatos' },
                { icon: Calendar, label: 'Agenda', href: '/agenda' },
            ],
        },
        {
            section: 'CONFIGURAÇÃO',
            items: [
                { icon: Briefcase, label: 'Serviços', href: '/servicos' },
                { icon: CalendarDays, label: 'Expediente', href: '/expediente' },
                { iconSrc: '/icon-logo-presencia-v1.0.png', label: 'Painel Presencia', href: '/painel-presencia' },
                { icon: Settings, label: 'Configurações', href: '/configuracoes' },
            ],
        },
    ];

interface SidebarProps {
    mobileOpen?: boolean;
    onMobileClose?: () => void;
    setMobileOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

function SidebarHeader() {
    const { open } = useSidebar();
    return (
        <div className="border-b border-border-light pb-4">
            <div className={cn(
                'flex items-center gap-3',
                !open && 'justify-center',
            )}>
                <Image
                    src="/icon-logo-v1.0.png"
                    alt="AgendaFlow"
                    width={40}
                    height={40}
                    quality={100}
                    className={cn(
                        'shrink-0 object-contain transition-all',
                        open ? 'h-10 w-10' : 'h-8 w-8',
                    )}
                />
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex min-w-0 flex-1 flex-col items-start gap-1"
                    >
                        <Image
                            src="/icon-write-v1.0.png"
                            alt="AgendaFlow"
                            width={120}
                            height={120}
                            quality={100}
                            className="h-7 w-auto object-left"
                        />
                        <SidebarTenant />
                    </motion.div>
                )}
            </div>
        </div>
    );
}

function SidebarSectionTitle({ title }: { title: string }) {
    const { open, animate } = useSidebar();
    const show = !animate || open;
    if (!show) return null;
    return (
        <h3 className="mb-2 px-0 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
        </h3>
    );
}

function SidebarTenant() {
    const { open } = useSidebar();
    const { session, selectTenant } = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
    const tenantDropdownRef = useRef<HTMLDivElement>(null);

    const tenants = session?.tenants ?? [];
    const hasMultipleTenants = tenants.length > 1;
    const currentTenant = tenants.find(t => getTenantId(t) === session?.currentTenantId);
    const tenantName = currentTenant ? getTenantLabel(currentTenant) : '';
    const otherTenants = tenants.filter(t => getTenantId(t) !== session?.currentTenantId);

    const handleSelectTenant = (tenantId: string) => {
        selectTenant(tenantId);
        setTenantDropdownOpen(false);
        queryClient.invalidateQueries();
        router.refresh();
    };

    if (!open) return null;

    return (
        <div ref={tenantDropdownRef} className="relative mt-1">
            {hasMultipleTenants ? (
                <>
                    <button
                        type="button"
                        onClick={() => setTenantDropdownOpen(prev => !prev)}
                        className="flex w-full items-center gap-0.5 text-left text-xs text-muted-foreground hover:text-foreground"
                        title="Trocar ambiente"
                    >
                        <span className="truncate">{tenantName}</span>
                        <ChevronDown
                            className={cn(
                                'h-3.5 w-3.5 shrink-0 transition-transform',
                                tenantDropdownOpen && 'rotate-180',
                            )}
                        />
                    </button>
                    {tenantDropdownOpen && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                aria-hidden
                                onClick={() => setTenantDropdownOpen(false)}
                            />
                            <div className="absolute left-0 top-full z-20 mt-1 max-h-40 min-w-[140px] overflow-y-auto rounded-lg border border-border-light bg-card py-1 shadow-lg">
                                {otherTenants.map(t => (
                                    <button
                                        key={getTenantId(t)}
                                        type="button"
                                        onClick={() => handleSelectTenant(getTenantId(t))}
                                        className="w-full px-3 py-2 text-left text-xs text-foreground hover:bg-muted"
                                    >
                                        {getTenantLabel(t)}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </>
            ) : (
                <p className="text-xs text-muted-foreground">{tenantName}</p>
            )}
        </div>
    );
}

const ROLE_LABELS: Record<string, string> = {
    admin: 'Administrador',
    user: 'Recepção',
};

function getRoleLabel(role: string | undefined): string {
    if (!role) return 'Recepção';
    return ROLE_LABELS[role] ?? role;
}

function ProfileFooter({ user, onLogout }: { user: ReturnType<typeof useAuth>['user']; onLogout: () => void }) {
    const { open } = useSidebar();
    const roleLabel = getRoleLabel(user?.role);

    const avatar = user?.avatarUrl ?? user?.avatar ? (
        <Image
            src={user!.avatarUrl ?? user!.avatar ?? ''}
            alt={user?.name ?? 'Avatar'}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
            unoptimized
        />
    ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-gradient font-semibold text-primary-foreground">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
    );

    if (!open) {
        return (
            <Link href="/meu-perfil" className="flex justify-center" onClick={() => undefined}>
                {avatar}
            </Link>
        );
    }

    return (
        <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
            <Link
                href="/meu-perfil"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:opacity-90"
            >
                {avatar}
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                        {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-muted-foreground">{roleLabel}</p>
                </div>
            </Link>
            <button
                type="button"
                onClick={e => {
                    e.preventDefault();
                    onLogout();
                }}
                className="shrink-0 text-muted-foreground hover:text-foreground"
                title="Sair"
            >
                <LogOut className="h-5 w-5" />
            </button>
        </div>
    );
}

export function Sidebar({ mobileOpen = false, onMobileClose, setMobileOpen }: SidebarProps) {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const handleSetOpen = (v: boolean | React.SetStateAction<boolean>) => {
        const next = typeof v === 'function' ? v(mobileOpen) : v;
        setMobileOpen?.(next);
        if (!next) onMobileClose?.();
    };

    const handleLogout = async () => {
        await logout();
    };

    const buildLinkConfig = (item: (typeof menuItems)[0]['items'][0]): SidebarLinkConfig => ({
        label: item.label,
        href: item.href,
        icon:
            'iconSrc' in item ? (
                <Image
                    src={item.iconSrc}
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 shrink-0 object-contain"
                />
            ) : (
                <item.icon className="h-5 w-5 shrink-0 text-current" />
            ),
    });

    return (
        <SidebarPrimitive
            open={mobileOpen}
            setOpen={handleSetOpen}
            animate={true}
        >
            <SidebarBody className="flex flex-col justify-between gap-4">
                <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
                    <SidebarHeader />
                    <nav className="mt-6 flex flex-col gap-1">
                        {menuItems.map(section => (
                            <div key={section.section} className="mb-4">
                                <SidebarSectionTitle title={section.section} />
                                <div className="flex flex-col gap-0.5">
                                    {section.items.map(item => {
                                        const isActive =
                                            pathname === item.href ||
                                            (item.href === '/presencia' && pathname.startsWith('/presencia'));
                                        return (
                                            <SidebarLink
                                                key={item.href}
                                                link={buildLinkConfig(item)}
                                                active={isActive}
                                                onClick={() => onMobileClose?.()}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>
                <div className="border-t border-border-light pt-4">
                    <ProfileFooter user={user} onLogout={handleLogout} />
                    <p className="mt-2 text-center text-xs text-muted-foreground">
                        v{process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0'}
                    </p>
                </div>
            </SidebarBody>
        </SidebarPrimitive>
    );
}

export default Sidebar;
