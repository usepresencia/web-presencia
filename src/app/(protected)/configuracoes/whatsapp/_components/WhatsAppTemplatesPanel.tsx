/**
 * Lista de templates WhatsApp: banner informativo, filtro por status, busca
 * e cards ricos (categoria, status, preview, variáveis, duplicar, remover).
 * Clicar no card abre o modal em modo de edição (editar e reenviar).
 *
 * @module WhatsAppTemplatesPanel
 * @author presencia.com.br
 */
'use client';

import type { WhatsAppTemplate } from '@/api/whatsapp';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { Copy, Globe, Info, KeyRound, Loader2, Megaphone, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

type StatusFilter = 'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED';

const STATUS_LABELS: Record<string, string> = {
    APPROVED: 'Aprovado',
    PENDING: 'Em análise',
    REJECTED: 'Rejeitado',
    PAUSED: 'Pausado',
    DISABLED: 'Desativado',
    IN_APPEAL: 'Em recurso',
    PENDING_DELETION: 'Removendo',
};

const STATUS_TONE: Record<string, { chip: string; dot: string }> = {
    APPROVED: { chip: 'bg-success-muted text-success', dot: 'bg-success' },
    PENDING: { chip: 'bg-warning-muted text-warning', dot: 'bg-warning' },
    REJECTED: { chip: 'bg-destructive/15 text-destructive', dot: 'bg-destructive' },
    PAUSED: { chip: 'bg-warning-muted text-warning', dot: 'bg-warning' },
    DISABLED: { chip: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
    IN_APPEAL: { chip: 'bg-info-muted text-info', dot: 'bg-info' },
    PENDING_DELETION: { chip: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
};

const CATEGORY_LABELS: Record<string, string> = {
    MARKETING: 'Marketing',
    UTILITY: 'Utilidade',
    AUTHENTICATION: 'Autenticação',
};

const CATEGORY_ICON: Record<string, typeof Megaphone> = {
    MARKETING: Megaphone,
    UTILITY: Info,
    AUTHENTICATION: KeyRound,
};

const CATEGORY_TONE: Record<string, string> = {
    MARKETING: 'bg-primary/15 text-primary',
    UTILITY: 'bg-info-muted text-info',
    AUTHENTICATION: 'bg-success-muted text-success',
};

function countVariables(bodyText: string | null | undefined): number {
    if (!bodyText) return 0;
    return new Set(Array.from(bodyText.matchAll(/\{\{(\d+)\}\}/g)).map(m => m[1])).size;
}

function formatRelativeTime(iso: string | null | undefined): string | null {
    if (!iso) return null;
    const diffMs = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diffMs / 60_000);
    if (minutes < 1) return 'agora';
    if (minutes < 60) return `há ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `há ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `há ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
    const months = Math.floor(days / 30);
    return `há ${months} ${months === 1 ? 'mês' : 'meses'}`;
}

interface WhatsAppTemplatesPanelProps {
    templates: WhatsAppTemplate[];
    isLoading: boolean;
    unavailable: boolean;
    deletingId: string | null;
    onDelete: (id: string) => void;
    onDuplicateTemplate: (template: WhatsAppTemplate) => void;
    onEditTemplate: (template: WhatsAppTemplate) => void;
}

export function WhatsAppTemplatesPanel({
    templates,
    isLoading,
    unavailable,
    deletingId,
    onDelete,
    onDuplicateTemplate,
    onEditTemplate,
}: WhatsAppTemplatesPanelProps) {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [search, setSearch] = useState('');
    const [templateToDelete, setTemplateToDelete] = useState<WhatsAppTemplate | null>(null);

    const counts = useMemo(
        () => ({
            ALL: templates.length,
            APPROVED: templates.filter(t => t.status === 'APPROVED').length,
            PENDING: templates.filter(t => t.status === 'PENDING').length,
            REJECTED: templates.filter(t => t.status === 'REJECTED').length,
        }),
        [templates],
    );

    const filtered = useMemo(() => {
        return templates.filter(t => {
            if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
            if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [templates, statusFilter, search]);

    if (unavailable) {
        return (
            <div className="px-4 py-6 sm:px-8">
                <h4 className="text-foreground font-semibold">Templates</h4>
                <p className="text-muted-foreground mt-1 text-sm">
                    Disponível em breve para este número.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col px-4 py-4 sm:px-6">
            <div className="border-warning/30 bg-warning-muted mb-4 flex items-start justify-between gap-3 rounded-xl border p-3 text-sm">
                <p className="text-foreground">
                    Templates da Meta precisam de aprovação antes de poder ser usados para iniciar
                    conversas.
                </p>
                <a
                    href="https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary shrink-0 font-medium hover:underline"
                >
                    Guia da Meta →
                </a>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
                {(['ALL', 'APPROVED', 'PENDING', 'REJECTED'] as const).map(f => (
                    <button
                        key={f}
                        type="button"
                        onClick={() => setStatusFilter(f)}
                        className={
                            statusFilter === f
                                ? 'bg-primary/15 text-primary rounded-full px-3 py-1.5 text-xs font-semibold'
                                : 'text-muted-foreground hover:text-foreground rounded-full px-3 py-1.5 text-xs font-medium'
                        }
                    >
                        {f === 'ALL' ? 'Todos' : STATUS_LABELS[f]} ({counts[f]})
                    </button>
                ))}
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar template..."
                    className="border-input bg-background ml-auto w-full max-w-56 rounded-md border px-3 py-1.5 text-sm"
                />
            </div>

            {isLoading ? (
                <div className="flex flex-col gap-2">
                    {[1, 2].map(i => (
                        <div key={i} className="bg-muted h-20 animate-pulse rounded-lg" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center text-sm">
                    {templates.length === 0
                        ? 'Nenhum template cadastrado.'
                        : 'Nenhum template corresponde ao filtro.'}
                </p>
            ) : (
                <div className="flex flex-col gap-2">
                    {filtered.map(t => {
                        const Icon = CATEGORY_ICON[t.category] ?? Info;
                        const variableCount = countVariables(t.bodyText);
                        const statusTone = t.status ? STATUS_TONE[t.status] : null;
                        const relativeTime = formatRelativeTime(t.updatedAt);
                        return (
                            <div
                                key={t.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => onEditTemplate(t)}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' || e.key === ' ') onEditTemplate(t);
                                }}
                                className="border-primary/15 bg-card hover:border-primary/30 flex cursor-pointer items-start gap-3 rounded-xl border p-4 shadow-sm transition-colors"
                            >
                                <div
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${CATEGORY_TONE[t.category] ?? 'bg-muted text-muted-foreground'}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-foreground font-mono text-sm font-bold">
                                            {t.name}
                                        </span>
                                        {t.status && statusTone && (
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone.chip}`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusTone.dot}`}
                                                />
                                                {STATUS_LABELS[t.status] ?? t.status}
                                            </span>
                                        )}
                                        <span className="bg-muted text-foreground rounded-full px-2.5 py-0.5 text-xs">
                                            {CATEGORY_LABELS[t.category] ?? t.category}
                                        </span>
                                        <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                                            <Globe className="h-3.5 w-3.5" />
                                            {t.language}
                                        </span>
                                    </div>
                                    {t.bodyText && (
                                        <p className="text-muted-foreground mt-1.5 truncate text-sm">
                                            {t.bodyText}
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-2">
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={e => {
                                                e.stopPropagation();
                                                onDuplicateTemplate(t);
                                            }}
                                            className="text-muted-foreground hover:text-foreground transition-colors"
                                            title="Duplicar"
                                        >
                                            <Copy className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={deletingId === t.id}
                                            onClick={e => {
                                                e.stopPropagation();
                                                setTemplateToDelete(t);
                                            }}
                                            className="text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                                            title="Remover"
                                        >
                                            {deletingId === t.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    <div className="text-right">
                                        {variableCount > 0 && (
                                            <p className="text-foreground text-xs font-semibold">
                                                {variableCount}{' '}
                                                {variableCount === 1 ? 'VARIÁVEL' : 'VARIÁVEIS'}
                                            </p>
                                        )}
                                        {relativeTime && (
                                            <p className="text-muted-foreground mt-0.5 text-xs">
                                                atualizado {relativeTime}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <ConfirmationDialog
                open={!!templateToDelete}
                onOpenChange={open => !open && setTemplateToDelete(null)}
                title="Remover template?"
                description={
                    templateToDelete
                        ? `Remover "${templateToDelete.name}"? Essa ação não pode ser desfeita.`
                        : ''
                }
                confirmLabel="Remover"
                cancelLabel="Cancelar"
                onConfirm={() => {
                    if (templateToDelete) onDelete(templateToDelete.id);
                }}
                variant="destructive"
                icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
            />
        </div>
    );
}
