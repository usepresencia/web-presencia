/**
 * Primitivos da sidebar colapsável (desktop) e overlay (mobile).
 * Usado pelo layout protegido com tokens do design system.
 *
 * @module sidebar
 * @author agendaflow.com.br
 */
'use client';

import { cn } from '@/lib/ui/_utils/cn';
import Link, { type LinkProps } from 'next/link';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface SidebarLinkConfig {
    label: string;
    href: string;
    icon: React.ReactNode;
}

interface SidebarContextProps {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

export function useSidebar() {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error('useSidebar must be used within a SidebarProvider');
    }
    return context;
}

export function SidebarProvider({
    children,
    open: openProp,
    setOpen: setOpenProp,
    animate = true,
}: {
    children: React.ReactNode;
    open?: boolean;
    setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
    animate?: boolean;
}) {
    const [openState, setOpenState] = useState(false);
    const open = openProp !== undefined ? openProp : openState;
    const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

    return (
        <SidebarContext.Provider value={{ open, setOpen, animate }}>
            {children}
        </SidebarContext.Provider>
    );
}

export function Sidebar({
    children,
    open,
    setOpen,
    animate,
}: {
    children: React.ReactNode;
    open?: boolean;
    setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
    animate?: boolean;
}) {
    return (
        <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
            {children}
        </SidebarProvider>
    );
}

export function SidebarBody(props: React.ComponentProps<typeof motion.div>) {
    return (
        <>
            <DesktopSidebar {...props} />
            <MobileSidebar {...(props as React.ComponentProps<'div'>)} />
        </>
    );
}

export function DesktopSidebar({
    className,
    children,
    ...props
}: React.ComponentProps<typeof motion.div>) {
    const { animate } = useSidebar();
    const [hovered, setHovered] = useState(false);
    const leaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearLeaveTimeout = () => {
        if (leaveTimeoutRef.current) {
            clearTimeout(leaveTimeoutRef.current);
            leaveTimeoutRef.current = null;
        }
    };

    const handleMouseEnter = () => {
        clearLeaveTimeout();
        setHovered(true);
    };

    const handleMouseLeave = () => {
        // Atraso para evitar fechar com o mouse parado em cima: só fecha após sair de fato
        leaveTimeoutRef.current = setTimeout(() => {
            leaveTimeoutRef.current = null;
            setHovered(false);
        }, 300);
    };

    useEffect(() => {
        return () => clearLeaveTimeout();
    }, []);

    const easeInOut = [0.4, 0, 0.2, 1] as const;

    return (
        <SidebarContext.Provider value={{ open: hovered, setOpen: setHovered, animate }}>
            <motion.div
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                className={cn(
                    'relative hidden h-full flex-shrink-0 md:flex',
                )}
                animate={{ width: animate ? (hovered ? 300 : 72) : 300 }}
                transition={{ duration: 0.3, ease: easeInOut }}
            >
                <motion.div
                    className={cn(
                        'relative flex h-full flex-col overflow-hidden bg-card px-4 py-4',
                        className,
                    )}
                    animate={{
                        width: animate ? (hovered ? 300 : 72) : 300,
                    }}
                    transition={{ duration: 0.3, ease: easeInOut }}
                    {...props}
                >
                    {children}
                </motion.div>
            </motion.div>
        </SidebarContext.Provider>
    );
}

export function MobileSidebar({
    className,
    children,
    ...props
}: React.ComponentProps<'div'>) {
    const { open, setOpen } = useSidebar();
    return (
        <>
            <div
                className={cn(
                    'flex h-10 w-full flex-row items-center justify-between border-b border-border-light bg-card px-4 py-4 md:hidden',
                )}
                {...props}
            >
                <div className="z-20 flex w-full justify-end">
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="rounded-lg p-2 text-foreground hover:bg-muted"
                        aria-label={open ? 'Fechar menu' : 'Abrir menu'}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-6 w-6"
                        >
                            <line x1="4" x2="20" y1="12" y2="12" />
                            <line x1="4" x2="20" y1="6" y2="6" />
                            <line x1="4" x2="20" y1="18" y2="18" />
                        </svg>
                    </button>
                </div>
            </div>
            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[99] bg-black/50 md:hidden"
                            aria-hidden
                            onClick={() => setOpen(false)}
                        />
                        <motion.div
                            initial={{ x: '-100%', opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '-100%', opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className={cn(
                                'fixed inset-0 z-[100] flex h-full w-full flex-col justify-between bg-card p-10 md:hidden',
                                className,
                            )}
                        >
                            <button
                                type="button"
                                className="absolute right-10 top-10 z-50 text-foreground hover:text-muted-foreground"
                                onClick={() => setOpen(false)}
                                aria-label="Fechar menu"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-6 w-6"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>
                            {children}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

export function SidebarLink({
    link,
    className,
    active,
    ...props
}: {
    link: SidebarLinkConfig;
    className?: string;
    active?: boolean;
} & Omit<LinkProps, 'href'>) {
    const { open, animate } = useSidebar();
    return (
        <Link
            href={link.href}
            className={cn(
                'group/sidebar flex items-center justify-start gap-2 rounded-lg px-2 py-2',
                active && 'rounded-lg bg-primary-gradient text-primary-foreground [&_svg]:text-primary-foreground',
                !active && 'text-foreground hover:bg-muted',
                className,
            )}
            {...props}
        >
            {link.icon}
            <motion.span
                animate={{
                    display: animate ? (open ? 'inline-block' : 'none') : 'inline-block',
                    opacity: animate ? (open ? 1 : 0) : 1,
                }}
                className="whitespace-pre text-sm transition duration-150 group-hover/sidebar:translate-x-1 inline-block !p-0 !m-0"
            >
                {link.label}
            </motion.span>
        </Link>
    );
}
