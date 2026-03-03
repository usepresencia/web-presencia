/**
 * Toaster de notificações.
 *
 * @module Toast
 * @author agendaflow.com.br
 */

'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { motion } from 'framer-motion';
import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner';
import {
    CheckCircle,
    AlertCircle,
    Info,
    AlertTriangle,
    X,
} from 'lucide-react';

import { cn } from '@/lib/ui/_utils/cn';

type Variant = 'default' | 'success' | 'error' | 'warning';
type Position =
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';

interface ActionButton {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'ghost';
}

export interface ToasterProps {
    title?: string;
    message: string;
    variant?: Variant;
    duration?: number;
    position?: Position;
    actions?: ActionButton;
    onDismiss?: () => void;
    highlightTitle?: boolean;
}

export interface ToasterRef {
    show: (props: ToasterProps) => void;
}

const variantStyles: Record<Variant, string> = {
    default: 'bg-card border-primary/15 text-foreground',
    success: 'bg-card border-primary/15 text-foreground',
    error: 'bg-card border-destructive/15 text-foreground',
    warning: 'bg-card border-warning/15 text-foreground',
};

const titleColor: Record<Variant, string> = {
    default: 'text-foreground',
    success: 'text-primary',
    error: 'text-destructive',
    warning: 'text-[var(--warning)]',
};

const iconColor: Record<Variant, string> = {
    default: 'text-muted-foreground',
    success: 'text-primary',
    error: 'text-destructive',
    warning: 'text-[var(--warning)]',
};

const variantIcons: Record<Variant, React.ComponentType<{ className?: string }>> = {
    default: Info,
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
};

const toastAnimation = {
    initial: { opacity: 0, y: 50, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 50, scale: 0.95 },
};

const Toaster = forwardRef<ToasterRef, { defaultPosition?: Position }>(
    ({ defaultPosition = 'bottom-right' }, ref) => {
        const toastReference = useRef<ReturnType<typeof sonnerToast.custom> | null>(null);

        useImperativeHandle(ref, () => ({
            show({
                title,
                message,
                variant = 'default',
                duration = 4000,
                position = defaultPosition,
                actions,
                onDismiss,
                highlightTitle,
            }) {
                const Icon = variantIcons[variant];

                toastReference.current = sonnerToast.custom(
                    (toastId) => (
                        <motion.div
                            variants={toastAnimation}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className={cn(
                                'flex w-full max-w-xs items-center justify-between rounded-[var(--radius)] border p-3 shadow-card',
                                variantStyles[variant],
                            )}
                        >
                            <div className="flex items-start gap-2">
                                <Icon
                                    className={cn(
                                        'mt-0.5 h-4 w-4 shrink-0',
                                        iconColor[variant],
                                    )}
                                />
                                <div className="space-y-0.5">
                                    {title && (
                                        <h3
                                            className={cn(
                                                'text-xs font-medium leading-none',
                                                titleColor[variant],
                                                highlightTitle && variant === 'success' && 'text-primary',
                                            )}
                                        >
                                            {title}
                                        </h3>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        {message}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {actions?.label && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            actions.onClick();
                                            sonnerToast.dismiss(toastId);
                                        }}
                                        className={cn(
                                            'whitespace-nowrap cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring',
                                            variant === 'success' &&
                                                'bg-primary-gradient text-primary-foreground border border-transparent hover:opacity-90',
                                            variant === 'error' &&
                                                'border border-destructive text-destructive hover:bg-destructive/10',
                                            variant === 'warning' &&
                                                'border border-[var(--warning)] text-[var(--warning)] hover:bg-[var(--warning-muted)]',
                                            variant === 'default' &&
                                                'border border-border text-foreground hover:bg-muted',
                                        )}
                                    >
                                        {actions.label}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => {
                                        sonnerToast.dismiss(toastId);
                                        onDismiss?.();
                                    }}
                                    className="rounded-full p-1 transition-colors hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-ring"
                                    aria-label="Fechar notificação"
                                >
                                    <X className="h-3 w-3 text-muted-foreground" />
                                </button>
                            </div>
                        </motion.div>
                    ),
                    { duration, position },
                );
            },
        }));

        return (
            <SonnerToaster
                position={defaultPosition}
                toastOptions={{ unstyled: true, className: 'flex justify-end' }}
            />
        );
    },
);

Toaster.displayName = 'Toaster';

export default Toaster;
