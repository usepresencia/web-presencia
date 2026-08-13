'use client';

import { sendMessageAction } from '@/actions/conversations';
import { getEscalationAction, listEscalationsAction } from '@/actions/presencia-policies';
import type {
    EscalationDetailDTO,
    EscalationListItemDTO,
    ListEscalationsQueryDTO,
} from '@/api/presencia-policies';
import { handleError, showToast } from '@/lib/errors/handler';
import { useCallback, useEffect, useState } from 'react';

type LoadError = 'forbidden' | 'error' | null;

function isForbidden(err: unknown): boolean {
    if (!err || typeof err !== 'object') return false;
    if ((err as { status?: number }).status === 403) return true;
    if (err instanceof Error && err.message === 'Forbidden') return true;
    return false;
}

export function useEscalacoes() {
    const [escalations, setEscalations] = useState<EscalationListItemDTO[]>([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
    const [filters, setFilters] = useState<ListEscalationsQueryDTO>({ page: 1, limit: 20 });
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<LoadError>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [detail, setDetail] = useState<EscalationDetailDTO | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [sendingReply, setSendingReply] = useState(false);

    const load = useCallback(async (q: ListEscalationsQueryDTO) => {
        setLoading(true);
        setLoadError(null);
        try {
            const data = await listEscalationsAction(q);
            setEscalations(data.escalations);
            setPagination(data.pagination);
        } catch (err) {
            setLoadError(isForbidden(err) ? 'forbidden' : 'error');
            if (!isForbidden(err)) handleError(err, { toast: false });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load({ page: 1, limit: 20 });
    }, [load]);

    const applyFilter = useCallback(
        (patch: Partial<ListEscalationsQueryDTO>) => {
            const next = { ...filters, ...patch, page: 1 };
            setFilters(next);
            load(next);
        },
        [filters, load],
    );

    const selectEscalation = useCallback(async (id: string | null) => {
        setSelectedId(id);
        setDetail(null);
        if (!id) return;
        setDetailLoading(true);
        try {
            const d = await getEscalationAction(id);
            setDetail(d);
        } catch (err) {
            handleError(err, { toast: true });
        } finally {
            setDetailLoading(false);
        }
    }, []);

    const sendReply = useCallback(
        async (conversationId: string, content: string) => {
            setSendingReply(true);
            try {
                await sendMessageAction(conversationId, {
                    contentText: content,
                    fromProfessional: true,
                });
                if (selectedId) await selectEscalation(selectedId);
                return true;
            } catch (err) {
                const isWindowExpired =
                    err instanceof Error && err.message.includes('A janela de 24h');
                if (isWindowExpired) {
                    showToast({
                        title: 'Janela de 24h expirada',
                        message:
                            'Abra a conversa no chat pra enviar um template aprovado e reabrir o atendimento.',
                        variant: 'warning',
                    });
                } else {
                    handleError(err, { toast: true });
                }
                return false;
            } finally {
                setSendingReply(false);
            }
        },
        [selectedId, selectEscalation],
    );

    return {
        escalations,
        pagination,
        filters,
        loading,
        loadError,
        selectedId,
        detail,
        detailLoading,
        sendingReply,
        load,
        applyFilter,
        selectEscalation,
        sendReply,
    };
}
