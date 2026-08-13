'use client';

import type { EscalationReason, EscalationStatus } from '@/api/presencia-policies';
import { Button } from '@/lib/ui/button';
import { ChevronDown, ChevronUp, Loader2, LockKeyhole, Send } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EscalationResolveToggle } from '../../presencia/_components/EscalationResolveToggle';
import { useEscalacoes } from '../_hooks/useEscalacoes';

const REASON_LABELS: Record<EscalationReason, string> = {
    legal_threat: 'Ameaça Legal',
    abusive_language: 'Linguagem Abusiva',
    repeated_off_topic: 'Fora do Assunto',
    tool_error_after_retries: 'Erro de Ferramenta',
    frustrated_high: 'Frustração Alta',
    data_not_found: 'Dados Não Encontrados',
};

const PRIORITY_STYLES = {
    critical: 'bg-destructive/10 text-destructive border-destructive/20',
    high: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    normal: 'bg-muted text-muted-foreground border-border-light',
};

const PRIORITY_LABELS = { critical: 'Crítico', high: 'Alto', normal: 'Normal' };

function formatDate(iso: string) {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

export function EscalacoesPanel() {
    const {
        escalations,
        pagination,
        filters,
        loading,
        loadError,
        load,
        applyFilter,
        selectedId,
        detail,
        detailLoading,
        sendingReply,
        selectEscalation,
        sendReply,
    } = useEscalacoes();

    const [replyText, setReplyText] = useState('');
    const [statusFilter, setStatusFilter] = useState<EscalationStatus | ''>('');

    useEffect(() => {
        setReplyText('');
    }, [selectedId]);
    const [reasonFilter, setReasonFilter] = useState<EscalationReason | ''>('');

    const handleSendReply = async () => {
        if (!detail || !replyText.trim()) return;
        const success = await sendReply(detail.conversationId, replyText);
        if (success) setReplyText('');
    };

    const handleFilter = (status: EscalationStatus | '', reason: EscalationReason | '') => {
        setStatusFilter(status);
        setReasonFilter(reason);
        applyFilter({
            status: status || undefined,
            reason: reason || undefined,
        });
    };

    const selectClass =
        'rounded-lg border border-primary/15 bg-card px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent';

    return (
        <div className="border-primary/15 bg-card flex min-h-0 w-full flex-1 flex-col border">
            {/* Header + filtros */}
            <div className="border-primary/15 shrink-0 border-b px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-foreground text-lg font-semibold">Escalações</h3>
                        <p className="text-muted-foreground text-sm">
                            {pagination.total} ocorrência{pagination.total !== 1 ? 's' : ''}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <select
                            className={selectClass}
                            value={statusFilter}
                            onChange={e =>
                                handleFilter(e.target.value as EscalationStatus | '', reasonFilter)
                            }
                        >
                            <option value="">Todos os status</option>
                            <option value="pending">Pendente</option>
                            <option value="resolved">Resolvido</option>
                        </select>
                        <select
                            className={selectClass}
                            value={reasonFilter}
                            onChange={e =>
                                handleFilter(statusFilter, e.target.value as EscalationReason | '')
                            }
                        >
                            <option value="">Todos os motivos</option>
                            {(Object.keys(REASON_LABELS) as EscalationReason[]).map(r => (
                                <option key={r} value={r}>
                                    {REASON_LABELS[r]}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div
                    className="from-primary/30 mt-4 h-px w-[60%] bg-linear-to-r to-transparent"
                    aria-hidden
                />
            </div>

            {/* Lista */}
            <div className="min-h-0 flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex h-40 items-center justify-center">
                        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
                    </div>
                ) : loadError === 'forbidden' ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
                        <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
                            <LockKeyhole className="text-muted-foreground h-6 w-6" />
                        </div>
                        <p className="text-foreground text-center font-medium">
                            Funcionalidade não disponível
                        </p>
                        <p className="text-muted-foreground max-w-sm text-center text-sm">
                            Seu perfil não tem permissão para acessar as escalações deste tenant.
                            Verifique se seu perfil profissional está configurado e se a assinatura
                            está ativa.
                        </p>
                    </div>
                ) : loadError === 'error' ? (
                    <div className="flex h-40 flex-col items-center justify-center gap-3">
                        <p className="text-muted-foreground">
                            Não foi possível carregar as escalações.
                        </p>
                        <Button onClick={() => load({ page: 1, limit: 20 })}>
                            Tentar novamente
                        </Button>
                    </div>
                ) : escalations.length === 0 ? (
                    <div className="flex h-40 items-center justify-center">
                        <p className="text-muted-foreground text-sm">
                            Nenhuma escalação encontrada.
                        </p>
                    </div>
                ) : (
                    <div className="divide-primary/10 divide-y px-4 sm:px-6">
                        {escalations.map(esc => {
                            const isOpen = selectedId === esc.id;
                            return (
                                <div key={esc.id} className="py-4">
                                    {/* Card row */}
                                    <button
                                        type="button"
                                        className={`flex w-full items-start gap-3 text-left ${esc.resolvedAt ? 'cursor-default' : ''}`}
                                        onClick={() => {
                                            if (esc.resolvedAt) return;
                                            selectEscalation(isOpen ? null : esc.id);
                                        }}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded-full border px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[esc.priority]}`}
                                                >
                                                    {PRIORITY_LABELS[esc.priority]}
                                                </span>
                                                <span className="text-muted-foreground text-xs">
                                                    {REASON_LABELS[esc.reason]}
                                                </span>
                                                {esc.resolvedAt && (
                                                    <span className="text-xs text-green-600">
                                                        ✓ Resolvido
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-foreground text-sm font-medium">
                                                {esc.contactName}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                {esc.contactPhone} · {formatDate(esc.createdAt)}
                                            </p>
                                            {esc.resolvedAt ? (
                                                esc.resolutionNotes && (
                                                    <div className="glass-light border-accent! text-foreground mt-2 rounded-md border-l-3! px-2.5 py-2 text-xs">
                                                        <span className="text-muted-foreground mb-0.5 block text-[10px] font-semibold tracking-wide uppercase">
                                                            Nota da resolução
                                                        </span>
                                                        {esc.resolutionNotes}
                                                    </div>
                                                )
                                            ) : esc.conversationPreview.length > 0 ? (
                                                <p className="text-muted-foreground mt-1 truncate text-xs">
                                                    {esc.conversationPreview[0]}
                                                </p>
                                            ) : null}
                                        </div>
                                        {!esc.resolvedAt &&
                                            (isOpen ? (
                                                <ChevronUp className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                                            ) : (
                                                <ChevronDown className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                                            ))}
                                    </button>

                                    {/* Detalhe expandido */}
                                    {isOpen && (
                                        <div className="bg-muted/40 border-primary/10 mt-3 rounded-lg border p-4">
                                            {detailLoading ? (
                                                <div className="flex items-center justify-center py-6">
                                                    <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                                                </div>
                                            ) : detail ? (
                                                <div className="space-y-4">
                                                    {/* Histórico */}
                                                    <div>
                                                        <div className="mb-2 flex items-center justify-between">
                                                            <h4 className="text-foreground text-sm font-semibold">
                                                                Histórico da conversa
                                                            </h4>
                                                            <Link
                                                                href={`/presencia/${detail.conversationId}`}
                                                                className="text-accent text-xs hover:underline"
                                                            >
                                                                Abrir no chat
                                                            </Link>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {detail.conversationHistory.map(
                                                                (msg, i) => {
                                                                    const isOutgoing =
                                                                        msg.sender ===
                                                                            'professional' ||
                                                                        msg.sender === 'presencia';
                                                                    return (
                                                                        <div
                                                                            key={i}
                                                                            className={`flex w-full ${isOutgoing ? 'justify-end' : 'justify-start'}`}
                                                                        >
                                                                            <span
                                                                                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                                                                                    isOutgoing
                                                                                        ? 'bg-accent text-accent-foreground rounded-tr-none'
                                                                                        : 'bg-card text-foreground border-primary/15 rounded-tl-none border'
                                                                                }`}
                                                                            >
                                                                                {msg.message}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                },
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="bg-muted focus-within:ring-accent/20 focus-within:bg-card relative flex items-center gap-2 rounded-xl p-2 ring-1 ring-transparent transition-all">
                                                        <input
                                                            type="text"
                                                            value={replyText}
                                                            onChange={e =>
                                                                setReplyText(e.target.value)
                                                            }
                                                            onKeyDown={e =>
                                                                e.key === 'Enter' &&
                                                                void handleSendReply()
                                                            }
                                                            disabled={sendingReply}
                                                            placeholder="Responder ao cliente…"
                                                            className="placeholder:text-muted-foreground flex-1 bg-transparent text-sm outline-none disabled:cursor-default"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleSendReply()}
                                                            disabled={
                                                                sendingReply || !replyText.trim()
                                                            }
                                                            className="bg-accent text-accent-foreground rounded-lg p-2 shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            <Send className="h-4 w-4" />
                                                        </button>
                                                    </div>

                                                    {/* Resolução (apenas se pendente) */}
                                                    {!detail.resolvedAt && (
                                                        <div className="border-primary/15 border-t pt-4">
                                                            <EscalationResolveToggle
                                                                conversationId={
                                                                    detail.conversationId
                                                                }
                                                                activeEscalationId={detail.id}
                                                                escalationReplied={
                                                                    detail.escalationReplied
                                                                }
                                                                onResolved={() => {
                                                                    selectEscalation(null);
                                                                    load(filters);
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
