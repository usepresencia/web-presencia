/**
 * Modal de confirmação pra marcar uma escalação como resolvida — usado tanto
 * pelo ChatWindow quanto pelo painel de escalações, via EscalationResolveToggle.
 *
 * @module ResolveEscalationModal
 * @author presencia.com.br
 */

'use client';

import { handleError } from '@/lib/errors/handler';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/lib/ui/alert-dialog';
import { useState } from 'react';

interface ResolveEscalationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: (notes: string) => void | Promise<void>;
}

export function ResolveEscalationModal({
    open,
    onOpenChange,
    onConfirm,
}: ResolveEscalationModalProps) {
    const [notes, setNotes] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleConfirm = async () => {
        setIsLoading(true);
        try {
            await Promise.resolve(onConfirm(notes));
            setNotes('');
            onOpenChange(false);
        } catch (err) {
            handleError(err, { toast: true });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AlertDialog
            open={open}
            onOpenChange={next => {
                if (!next) setNotes('');
                onOpenChange(next);
            }}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Marcar escalação como resolvida?</AlertDialogTitle>
                    <AlertDialogDescription>
                        A resposta automática da Presencia será reativada nesta conversa assim que
                        você confirmar.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <textarea
                    className="border-primary/15 bg-card focus:border-accent focus:ring-accent w-full resize-none rounded-lg border px-3 py-2 text-sm focus:ring-1 focus:outline-none"
                    rows={3}
                    placeholder="Notas sobre a resolução (opcional)…"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    disabled={isLoading}
                />
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={e => {
                            e.preventDefault();
                            void handleConfirm();
                        }}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Aguarde…' : 'Salvar'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
