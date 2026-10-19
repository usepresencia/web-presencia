/**
 * Sidebar da página de configurações: lista de integrações (WhatsApp, Calendário, Notificações).
 *
 * @module ConfiguracoesSidebar
 * @author presencia.com.br
 */

'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { ArrowRight, Bell, Calendar, Mail } from 'lucide-react';

const WHATSAPP_SVG = (
    <svg className="text-success h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

export type ConfiguracoesSectionId = 'whatsapp' | 'calendar' | 'email' | 'notificacoes';

interface ConfiguracoesSidebarProps {
    selectedId: ConfiguracoesSectionId | null;
    onSelect: (id: ConfiguracoesSectionId) => void;
}

const SECTIONS: {
    id: ConfiguracoesSectionId;
    label: string;
    description: string;
    icon: React.ReactNode;
    tone: 'success' | 'info' | 'primary';
}[] = [
    {
        id: 'whatsapp',
        label: 'WhatsApp',
        description: 'Conexão de números',
        icon: WHATSAPP_SVG,
        tone: 'success',
    },
    {
        id: 'calendar',
        label: 'Calendar',
        description: 'Sincronização de agenda',
        icon: <Calendar className="text-info h-5 w-5" />,
        tone: 'info',
    },
    {
        id: 'email',
        label: 'E-mail',
        description: 'Envio e recebimento',
        icon: <Mail className="text-primary h-5 w-5" />,
        tone: 'primary',
    },
    {
        id: 'notificacoes',
        label: 'Notificações',
        description: 'Alertas e lembretes',
        icon: <Bell className="text-primary h-5 w-5" />,
        tone: 'primary',
    },
];

const TONE_BG: Record<'success' | 'info' | 'primary', string> = {
    success: 'bg-success-muted text-success',
    info: 'bg-info-muted text-info',
    primary: 'bg-primary/15 text-primary',
};

export function ConfiguracoesSidebar({ selectedId, onSelect }: ConfiguracoesSidebarProps) {
    return (
        <>
            {/* Mobile: faixa horizontal */}
            <div className="border-border-light bg-card flex shrink-0 flex-col border-b md:hidden">
                <div className="overflow-x-auto">
                    <div className="flex flex-nowrap gap-2 px-4 py-3">
                        {SECTIONS.map(section => (
                            <button
                                key={section.id}
                                type="button"
                                onClick={() => onSelect(section.id)}
                                className={`flex min-w-30 shrink-0 items-center gap-2 rounded-lg border bg-white p-3 text-left transition-all duration-200 ${
                                    selectedId === section.id
                                        ? 'border-accent/50'
                                        : 'border-border-light hover:scale-[1.02]'
                                }`}
                            >
                                <span className="shrink-0">{section.icon}</span>
                                <span className="text-foreground truncate text-sm font-semibold">
                                    {section.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Desktop: sidebar vertical */}
            <div className="border-border-light bg-muted hidden w-80 shrink-0 border-r md:block">
                <div className="p-6">
                    <div className="space-y-2">
                        {SECTIONS.map(section => {
                            const isSelected = selectedId === section.id;
                            return (
                                <button
                                    key={section.id}
                                    type="button"
                                    onClick={() => onSelect(section.id)}
                                    className={cn(
                                        'group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200',
                                        isSelected
                                            ? 'border-primary/40 bg-card ring-primary/20 shadow-(--shadow-elevated) ring-1'
                                            : 'border-border-light bg-card/60 hover:border-primary/30 hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-(--shadow-card)',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform',
                                            TONE_BG[section.tone],
                                            isSelected && 'scale-105',
                                        )}
                                    >
                                        {section.icon}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="text-foreground block text-[15px] font-semibold">
                                            {section.label}
                                        </span>
                                        <span className="text-muted-foreground mt-0.5 block truncate text-xs">
                                            {section.description}
                                        </span>
                                    </span>
                                    <ArrowRight
                                        className={cn(
                                            'h-4 w-4 shrink-0 transition-all',
                                            isSelected
                                                ? 'text-primary translate-x-0 opacity-100'
                                                : 'text-muted-foreground -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100',
                                        )}
                                        aria-hidden
                                    />
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
}
