/**
 * Barra lateral de navegação com menu, seletor de tenant, perfil e suporte mobile.
 * Usa primitivos de src/lib/ui/sidebar (colapsável no desktop, overlay no mobile).
 *
 * @module Sidebar
 * @author presencia.com.br
 */
'use client';

import {
    getTenantId,
    getTenantLabel,
    getTenantRoleLabel,
    isInternalUser,
} from '@/lib/auth/auth.utils';
import { clientEnv } from '@/lib/config/env.client';
import { useAuth } from '@/lib/providers/AuthProvider';
import { cn } from '@/lib/ui/_utils/cn';
import {
    SidebarBody,
    SidebarLink,
    Sidebar as SidebarPrimitive,
    useSidebar,
    type SidebarLinkConfig,
} from '@/lib/ui/sidebar';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
    Briefcase,
    Calendar,
    CalendarDays,
    ChevronDown,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    MessageSquareCode,
    Settings,
    UserCog,
    Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

type MenuItemIcon = { icon: LucideIcon } | { iconSrc: string; iconSrcActive?: string };

type MenuItem = { label: string; href: string; external?: boolean } & MenuItemIcon;
type MenuSection = { section: string; items: MenuItem[] };

function buildMenuSections(internal: boolean): MenuSection[] {
    const sections: MenuSection[] = [
        {
            section: 'PRINCIPAL',
            items: [
                { icon: LayoutDashboard, label: 'Minha agenda', href: '/dashboard' },
                {
                    iconSrc: '/image/icon-logo-presencia-v1.0.png',
                    iconSrcActive: '/image/icon-logo-presencia-white-v1.0.png',
                    label: 'Presencia',
                    href: '/presencia',
                },
                { icon: Users, label: 'Contatos', href: '/contatos' },
                { icon: Calendar, label: 'Agenda', href: '/agenda' },
            ],
        },
        {
            section: 'CONFIGURAÇÃO',
            items: [
                { icon: Briefcase, label: 'Serviços', href: '/servicos' },
                { icon: CalendarDays, label: 'Expediente', href: '/expediente' },
                {
                    iconSrc: '/image/icon-logo-presencia-v1.0.png',
                    iconSrcActive: '/image/icon-logo-presencia-white-v1.0.png',
                    label: 'Painel Presencia',
                    href: '/painel-presencia',
                },
                { icon: Settings, label: 'Configurações', href: '/configuracoes' },
            ],
        },
    ];

    if (internal) {
        sections.push({
            section: 'SUPORTE',
            items: [
                { icon: LifeBuoy, label: 'WhatsApp Sandbox', href: '/suporte/whatsapp' },
                {
                    icon: MessageSquareCode,
                    label: 'Templates WhatsApp',
                    href: '/suporte/whatsapp-templates',
                },
                {
                    icon: UserCog,
                    label: 'Painel Administrador',
                    href: '/api/admin-redirect',
                    external: true,
                },
            ],
        });
    }

    return sections;
}

interface SidebarProps {
    mobileOpen?: boolean;
    onMobileClose?: () => void;
    setMobileOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

function SidebarHeader() {
    const { open } = useSidebar();
    return (
        <div className="border-border-light border-b pb-4">
            <div className={cn('flex items-center gap-3', !open && 'justify-center')}>
                <Image
                    src="/image/icon-logo-presencia-v1.0.png"
                    alt="Presencia"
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
                        <span className="text-sidebar-primary-foreground text-base font-bold tracking-tight">
                            Presencia
                        </span>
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
        <h3 className="text-muted-foreground mb-2 px-0 text-xs font-semibold tracking-wider uppercase">
            {title}
        </h3>
    );
}

function SidebarTenant() {
    const { open } = useSidebar();
    const { sessionInfo, selectTenant } = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
    const tenantDropdownRef = useRef<HTMLDivElement>(null);

    const tenants = sessionInfo?.tenants ?? [];
    const hasMultipleTenants = tenants.length > 1;
    const currentTenant = tenants.find(t => getTenantId(t) === sessionInfo?.currentTenantId);
    const tenantName = currentTenant ? getTenantLabel(currentTenant) : '';
    const otherTenants = tenants.filter(t => getTenantId(t) !== sessionInfo?.currentTenantId);

    const handleSelectTenant = (tenantId: string) => {
        selectTenant(tenantId).catch(() => {
            // Falha já é revertida dentro de selectTenant (sessionInfo volta ao estado anterior);
            // aqui só evitamos unhandled rejection. Este componente não tem um mecanismo de
            // toast/erro local (diferente de TenantSelector.tsx), então não há feedback visível
            // adicional a mostrar aqui.
        });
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
                        className="text-muted-foreground hover:text-foreground flex w-full items-center gap-0.5 text-left text-xs"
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
                            <div className="border-border-light bg-card absolute top-full left-0 z-20 mt-1 max-h-40 min-w-35 overflow-y-auto rounded-lg border py-1 shadow-lg">
                                {otherTenants.map(t => (
                                    <button
                                        key={getTenantId(t)}
                                        type="button"
                                        onClick={() => handleSelectTenant(getTenantId(t))}
                                        className="text-foreground hover:bg-muted w-full px-3 py-2 text-left text-xs"
                                    >
                                        {getTenantLabel(t)}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </>
            ) : (
                <p className="text-muted-foreground text-xs">{tenantName}</p>
            )}
        </div>
    );
}

function ProfileFooter({
    user,
    onLogout,
}: {
    user: ReturnType<typeof useAuth>['user'];
    onLogout: () => void;
}) {
    const { open } = useSidebar();
    const { sessionInfo, currentTenantId } = useAuth();
    const roleLabel = getTenantRoleLabel(sessionInfo, currentTenantId);

    const avatar = user?.avatarUrl ? (
        <Image
            src={user.avatarUrl}
            alt={user?.name ?? 'Avatar'}
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
            unoptimized
        />
    ) : (
        <div className="bg-primary-gradient text-primary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold">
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
        <div className="bg-muted flex items-center gap-3 rounded-lg p-3">
            <Link
                href="/meu-perfil"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:opacity-90"
            >
                {avatar}
                <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-sm font-medium">
                        {user?.name || 'User'}
                    </p>
                    <p className="text-muted-foreground text-xs">{roleLabel}</p>
                </div>
            </Link>
            <button
                type="button"
                onClick={e => {
                    e.preventDefault();
                    onLogout();
                }}
                className="text-muted-foreground hover:text-foreground shrink-0"
                title="Sair"
            >
                <LogOut className="h-5 w-5" />
            </button>
        </div>
    );
}

export function Sidebar({ mobileOpen = false, onMobileClose, setMobileOpen }: SidebarProps) {
    const pathname = usePathname();
    const { user, sessionInfo, logout } = useAuth();
    const menuItems = buildMenuSections(isInternalUser(user));

    const handleSetOpen = (v: boolean | React.SetStateAction<boolean>) => {
        const next = typeof v === 'function' ? v(mobileOpen) : v;
        setMobileOpen?.(next);
        if (!next) onMobileClose?.();
    };

    const handleLogout = async () => {
        await logout();
    };

    const buildLinkConfig = (
        item: (typeof menuItems)[0]['items'][0],
        isActive: boolean,
    ): SidebarLinkConfig => ({
        label: item.label,
        href: item.href,
        icon:
            'iconSrc' in item ? (
                <Image
                    src={isActive && item.iconSrcActive ? item.iconSrcActive : item.iconSrc}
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
        <SidebarPrimitive open={mobileOpen} setOpen={handleSetOpen} animate={true}>
            <SidebarBody className="flex flex-col justify-between gap-4">
                <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
                    <SidebarHeader />
                    <nav className="mt-6 flex flex-col gap-1">
                        {menuItems.map(section => (
                            <div key={section.section} className="mb-4">
                                <SidebarSectionTitle title={section.section} />
                                <div className="flex flex-col gap-0.5">
                                    {section.items.map(item => {
                                        const isActive =
                                            pathname === item.href ||
                                            (item.href === '/presencia' &&
                                                pathname.startsWith('/presencia'));
                                        return (
                                            <SidebarLink
                                                key={item.href}
                                                link={buildLinkConfig(item, isActive)}
                                                active={isActive}
                                                onClick={() => onMobileClose?.()}
                                                {...(item.external && {
                                                    target: '_blank',
                                                    rel: 'noopener noreferrer',
                                                })}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </nav>
                </div>
                <div className="border-border-light border-t pt-4">
                    <ProfileFooter user={user} onLogout={handleLogout} />
                    <p className="text-muted-foreground mt-2 text-center text-xs">
                        v{clientEnv.NEXT_PUBLIC_APP_VERSION}
                    </p>
                </div>
            </SidebarBody>
        </SidebarPrimitive>
    );
}

export default Sidebar;
