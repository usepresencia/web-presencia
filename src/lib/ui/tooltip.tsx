/**
 * Tooltip (Radix) com conteúdo, seta e portal.
 *
 * @module tooltip
 * @author agendaflow.com.br
 */

'use client';

import {
    Arrow as TooltipArrowPrimitive,
    Content as TooltipContentPrimitive,
    Portal as TooltipPortal,
    Provider as TooltipProvider,
    Root as Tooltip,
    Trigger as TooltipTrigger,
} from '@radix-ui/react-tooltip';
import * as React from 'react';

import { cn } from '@/lib/ui/_utils/cn';

const TooltipContent = React.forwardRef<
    React.ElementRef<typeof TooltipContentPrimitive>,
    React.ComponentPropsWithoutRef<typeof TooltipContentPrimitive> & {
        showArrow?: boolean;
    }
>(({ className, sideOffset = 4, showArrow = false, ...props }, ref) => (
    <TooltipPortal>
        <TooltipContentPrimitive
            ref={ref}
            sideOffset={sideOffset}
            className={cn(
                'relative z-50 max-w-[280px] rounded-xl border border-primary/15 bg-card px-3 py-2 text-sm text-foreground shadow-sm',
                'animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
                'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
                className,
            )}
            {...props}
        >
            {props.children}
            {showArrow && (
                <TooltipArrowPrimitive className="-my-px fill-card drop-shadow-[0_1px_0_var(--border)]" />
            )}
        </TooltipContentPrimitive>
    </TooltipPortal>
));
TooltipContent.displayName = 'TooltipContent';

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
