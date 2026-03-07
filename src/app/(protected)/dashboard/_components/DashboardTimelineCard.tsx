/**
 * Card de lista em formato timeline para o dashboard (próximos, recentes, recepção).
 *
 * @module DashboardTimelineCard
 * @author agendaflow.com.br
 */
'use client';

import type { LucideIcon } from 'lucide-react';

export interface DashboardTimelineCardProps {
    title: string;
    icon: LucideIcon;
    emptyMessage: string;
    isEmpty: boolean;
    children: React.ReactNode;
}

/**
 * Card de lista em formato timeline para o dashboard (próximos, recentes, recepção).
 * Exibe título com ícone, mensagem quando vazio ou conteúdo (timeline) quando há itens.
 */
export function DashboardTimelineCard({
    title,
    icon: Icon,
    emptyMessage,
    isEmpty,
    children,
}: DashboardTimelineCardProps) {
    return (
        <div className="border-primary/15 bg-card rounded-xl border p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-2">
                <Icon className="text-muted-foreground h-5 w-5" />
                <h3 className="text-foreground text-lg font-semibold">{title}</h3>
            </div>
            <div className="space-y-0">
                {isEmpty ? (
                    <p className="text-muted-foreground text-sm">{emptyMessage}</p>
                ) : (
                    children
                )}
            </div>
        </div>
    );
}

/**
 * Uma linha da timeline: bolinha + conteúdo (+ opcional trailing, ex.: badge).
 * Usado dentro de lista com border-l-2.
 */
export function TimelineItem({
    children,
    trailing,
}: {
    children: React.ReactNode;
    trailing?: React.ReactNode;
}) {
    return (
        <div className="relative -left-[23px] flex gap-3 pb-5 last:pb-0">
            <div
                className="border-primary/30 bg-card mt-1.5 h-3 w-3 shrink-0 rounded-full border-2"
                aria-hidden
            />
            <div className="min-w-0 flex-1 pt-0.5">{children}</div>
            {trailing}
        </div>
    );
}
