/**
 * Menu dropdown com opções e suporte a animação (Framer Motion).
 *
 * @module dropdown-menu
 * @author agendaflow.com.br
 */

'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { ChevronDown } from 'lucide-react';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export type DropdownMenuProps = {
    options: {
        label: string;
        onClick: () => void;
        Icon?: React.ReactNode;
        disabled?: boolean;
    }[];
    children: React.ReactNode;
    hideChevron?: boolean;
    triggerClassName?: string;
    triggerSize?: 'default' | 'icon';
    /** Cursor ao passar sobre itens desabilitados. Padrão: not-allowed. Use "default" no chat para evitar ícone de bloqueado. */
    disabledOptionCursor?: 'default' | 'not-allowed';
};

export function DropdownMenu({
    options,
    children,
    hideChevron = false,
    triggerClassName,
    triggerSize = 'icon',
    disabledOptionCursor = 'not-allowed',
}: DropdownMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState<{ top: number; right: number } | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const toggle = useCallback(() => setIsOpen(prev => !prev), []);

    useLayoutEffect(() => {
        if (!isOpen || !triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        setPosition({
            top: rect.bottom + 4,
            right: window.innerWidth - rect.right,
        });
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (containerRef.current?.contains(target)) return;
            if (menuRef.current?.contains(target)) return;
            setIsOpen(false);
        };
        document.addEventListener('click', handleOutside, true);
        return () => document.removeEventListener('click', handleOutside, true);
    }, [isOpen]);

    const sizeClasses =
        triggerSize === 'icon'
            ? 'h-10 w-10 p-0'
            : 'h-10 px-4 py-2 flex w-full min-w-0 justify-between gap-2';

    const dropdownContent = (
        <AnimatePresence>
            {isOpen && position && (
                <motion.div
                    ref={menuRef}
                    role="menu"
                    initial={{ y: -4, scale: 0.98, opacity: 0 }}
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    exit={{ y: -4, scale: 0.98, opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className={cn(
                        'fixed z-[100] min-w-[12rem] w-full max-w-[12rem] rounded-xl border border-primary/15',
                        'bg-card p-1 text-primary shadow-md',
                    )}
                    style={{
                        top: position.top,
                        right: position.right,
                        left: 'auto',
                    }}
                >
                    {options?.length ? (
                        options.map((option, index) => (
                            <motion.button
                                key={option.label}
                                type="button"
                                role="menuitem"
                                initial={{ opacity: 0, x: 4 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.1, delay: index * 0.03 }}
                                exit={{ opacity: 0, x: 4 }}
                                disabled={option.disabled}
                                onClick={e => {
                                    e.stopPropagation();
                                    if (!option.disabled) {
                                        option.onClick();
                                        setIsOpen(false);
                                    }
                                }}
                                className={cn(
                                    'flex w-full cursor-pointer items-center gap-2 rounded-md border border-transparent px-3 py-2.5 text-left text-sm transition-colors',
                                    'hover:bg-primary/30',
                                    'disabled:opacity-50',
                                    disabledOptionCursor === 'default'
                                        ? 'disabled:cursor-default'
                                        : 'disabled:cursor-not-allowed',
                                )}
                            >
                                {option.Icon}
                                {option.label}
                            </motion.button>
                        ))
                    ) : (
                        <div className="px-3 py-2 text-xs text-muted-foreground">
                            Nenhuma opção
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );

    return (
        <div className="relative" ref={containerRef}>
            <button
                ref={triggerRef}
                type="button"
                disabled={false}
                onMouseDown={e => {
                    e.stopPropagation();
                    toggle();
                }}
                onClick={e => e.stopPropagation()}
                className={cn(
                    'inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-colors',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    'hover:bg-accent hover:text-accent-foreground',
                    sizeClasses,
                    triggerClassName,
                )}
            >
                {children ?? 'Menu'}
                {!hideChevron && (
                    <motion.span
                        className={cn(triggerSize === 'icon' && 'ml-0.5', 'shrink-0')}
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                    >
                        <ChevronDown className="h-4 w-4" />
                    </motion.span>
                )}
            </button>

            {typeof document !== 'undefined' &&
                createPortal(dropdownContent, document.body)}
        </div>
    );
}
