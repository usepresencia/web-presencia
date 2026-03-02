/**
 * Componente Badge com variantes para status e categorias.
 *
 * @module Badge
 * @author agendaflow.com.br
 */
'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/ui/_utils/cn';

const badgeVariants = cva(
    'inline-flex shrink-0 flex-nowrap self-start items-center justify-center whitespace-nowrap rounded-full border px-2.5 py-1 text-center text-xs font-medium leading-none transition-colors outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring/70',
    {
        variants: {
            variant: {
                default:
                    'border-transparent bg-primary text-primary-foreground',
                secondary:
                    'border-transparent bg-secondary text-secondary-foreground',
                destructive:
                    'border-transparent bg-destructive text-destructive-foreground',
                outline: 'text-foreground',
                neutral:
                    'border-transparent bg-muted text-foreground',
                pending:
                    'border-transparent bg-info-muted text-info',
                confirmed:
                    'border-transparent bg-secondary text-accent',
                finalized:
                    'border-transparent bg-success-muted text-success',
                cancelled:
                    'border-transparent bg-destructive/10 text-destructive',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
        VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div
            className={cn(badgeVariants({ variant }), className)}
            {...props}
        />
    );
}

export { Badge, badgeVariants };
