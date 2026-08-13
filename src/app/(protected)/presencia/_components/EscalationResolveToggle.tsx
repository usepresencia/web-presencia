/**
 * Toggle de 2 estados (travado / pronto pra resolver) pra escalações ativas —
 * reaproveitado pelo ChatWindow (quando a conversa está escalada) e pelo
 * painel de escalações (sempre, já que ali a conversa sempre está escalada).
 *
 * @module EscalationResolveToggle
 * @author presencia.com.br
 */

'use client';

import { resolveEscalationAction } from '@/actions/presencia-policies';
import { showToast } from '@/lib/errors/handler';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ResolveEscalationModal } from './ResolveEscalationModal';

interface EscalationResolveToggleProps {
    conversationId: string;
    activeEscalationId: string;
    escalationReplied: boolean;
    onResolved?: () => void;
}

export function EscalationResolveToggle({
    conversationId,
    activeEscalationId,
    escalationReplied,
    onResolved,
}: EscalationResolveToggleProps) {
    const queryClient = useQueryClient();
    const [modalOpen, setModalOpen] = useState(false);

    const handleConfirm = async (notes: string) => {
        await resolveEscalationAction(activeEscalationId, { notes: notes || undefined });
        showToast({
            title: 'Resolvido',
            message: 'Escalação encerrada.',
            variant: 'success',
        });
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
        queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
        onResolved?.();
    };

    return (
        <>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => escalationReplied && setModalOpen(true)}
                    disabled={!escalationReplied}
                    title={
                        !escalationReplied
                            ? 'Responda ao cliente para liberar a resolução'
                            : undefined
                    }
                    className="focus:ring-accent bg-muted relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed"
                >
                    <span className="bg-card inline-block h-3 w-3 translate-x-1 transform rounded-full transition-transform" />
                </button>
                <span className="text-warning flex items-center gap-1.5 text-xs font-medium">
                    {escalationReplied ? 'Marcar como resolvido' : '⚠️ Aguardando supervisor'}
                </span>
            </div>
            <ResolveEscalationModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onConfirm={handleConfirm}
            />
        </>
    );
}
