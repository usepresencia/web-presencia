/**
 * Lista de templates WhatsApp: banner informativo, filtro por status, busca
 * e cards ricos (categoria, status, preview, variáveis, duplicar, remover).
 *
 * @module WhatsAppTemplatesPanel
 * @author presencia.com.br
 */
'use client';

import type { CreateWhatsAppTemplateBody, WhatsAppTemplate } from '@/api/whatsapp';
import { Copy, FileText, Loader2, MessageCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { WhatsAppTemplateModal } from './WhatsAppTemplateModal';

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

const STATUS_TONE: Record<string, string> = {
    APPROVED: 'bg-success-muted text-success',
    PENDING: 'bg-warning-muted text-warning',
    REJECTED: 'bg-destructive/15 text-destructive',
    PAUSED: 'bg-warning-muted text-warning',
    DISABLED: 'bg-muted text-muted-foreground',
    IN_APPEAL: 'bg-info-muted text-info',
    PENDING_DELETION: 'bg-muted text-muted-foreground',
};

const CATEGORY_ICON: Record<string, typeof MessageCircle> = {
    MARKETING: MessageCircle,
    UTILITY: FileText,
    AUTHENTICATION: ShieldCheck,
};

function countVariables(bodyText: string | null | undefined): number {
    if (!bodyText) return 0;
    return new Set(Array.from(bodyText.matchAll(/\{\{(\d+)\}\}/g)).map(m => m[1])).size;
}

interface WhatsAppTemplatesPanelProps {
    templates: WhatsAppTemplate[];
    isLoading: boolean;
    unavailable: boolean;
    creating: boolean;
    deletingId: string | null;
    uploadingMedia: boolean;
    wabaId: string;
    onCreate: (body: CreateWhatsAppTemplateBody) => Promise<true | string>;
    onDelete: (id: string) => void;
    onUploadMedia: (file: File) => Promise<string | null>;
}

export function WhatsAppTemplatesPanel({
    templates,
    isLoading,
    unavailable,
    creating,
    deletingId,
    uploadingMedia,
    wabaId,
    onCreate,
    onDelete,
    onUploadMedia,
}: WhatsAppTemplatesPanelProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [duplicateFrom, setDuplicateFrom] = useState<WhatsAppTemplate | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [search, setSearch] = useState('');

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
                <button
                    type="button"
                    onClick={() => {
                        setDuplicateFrom(null);
                        setModalOpen(true);
                    }}
                    className="bg-primary-gradient text-primary-foreground shrink-0 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90"
                >
                    + Novo template
                </button>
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
                        const Icon = CATEGORY_ICON[t.category] ?? FileText;
                        const variableCount = countVariables(t.bodyText);
                        return (
                            <div
                                key={t.id}
                                className="border-primary/15 bg-card flex items-start gap-3 rounded-xl border p-3 shadow-sm"
                            >
                                <div className="bg-primary/15 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                                    <Icon className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-foreground font-mono text-sm font-medium">
                                            {t.name}
                                        </span>
                                        {t.status && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_TONE[t.status] ?? 'bg-muted text-muted-foreground'}`}
                                            >
                                                {STATUS_LABELS[t.status] ?? t.status}
                                            </span>
                                        )}
                                        <span className="text-muted-foreground text-[10px] uppercase">
                                            {t.category}
                                        </span>
                                        <span className="text-muted-foreground text-[10px] uppercase">
                                            {t.language}
                                        </span>
                                    </div>
                                    {t.bodyText && (
                                        <p className="text-muted-foreground mt-1 truncate text-xs">
                                            {t.bodyText}
                                        </p>
                                    )}
                                    {variableCount > 0 && (
                                        <span className="text-muted-foreground mt-1 block text-[10px]">
                                            {variableCount} VARIÁVEIS
                                        </span>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDuplicateFrom(t);
                                            setModalOpen(true);
                                        }}
                                        className="text-muted-foreground hover:text-foreground transition-colors"
                                        title="Duplicar"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={deletingId === t.id}
                                        onClick={() => onDelete(t.id)}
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
                            </div>
                        );
                    })}
                </div>
            )}

            <WhatsAppTemplateModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                duplicateFrom={duplicateFrom}
                wabaId={wabaId}
                creating={creating}
                uploadingMedia={uploadingMedia}
                onUploadMedia={onUploadMedia}
                onCreate={onCreate}
            />
        </div>
    );
}
