/**
 * Hook para estado e ações do modal progressivo de resposta (avaliação).
 * Controla passo atual, respostas por passo e envio via POST .../signal.
 *
 * @module useReviewResponseModal
 * @author agendaflow.com.br
 */
'use client';

import { sendAppointmentSignalAction } from '@/actions/appointments';
import type { ProfessionalSignalType } from '@/api/appointments';
import { handleError, showToast } from '@/lib/errors/handler';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import {
    getSignalsFromStepAnswers,
    REVIEW_STEPS,
    TOTAL_STEPS,
} from '../_utils/review-response-steps';

export interface UseReviewResponseModalParams {
    appointmentId: string | null;
    onSuccess?: () => void;
}

export function useReviewResponseModal({ appointmentId, onSuccess }: UseReviewResponseModalParams) {
    const queryClient = useQueryClient();
    const [stepIndex, setStepIndex] = useState(0);
    const [answers, setAnswers] = useState<(ProfessionalSignalType | null)[]>(
        REVIEW_STEPS.map(() => null),
    );

    const submitMutation = useMutation({
        mutationFn: async () => {
            const signals = getSignalsFromStepAnswers(answers);
            await sendAppointmentSignalAction(appointmentId!, {
                signals: signals.length > 0 ? signals : undefined,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'pending-client-reviews'] });
            queryClient.invalidateQueries({ queryKey: ['professional', 'appointments'] });
            showToast({
                title: 'Resposta enviada.',
                message: 'A avaliação foi registrada.',
                variant: 'success',
            });
            onSuccess?.();
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível enviar a resposta.' });
        },
    });

    const goNext = useCallback(() => {
        setStepIndex(i => Math.min(i + 1, TOTAL_STEPS - 1));
    }, []);

    const goBack = useCallback(() => {
        setStepIndex(i => Math.max(i - 1, 0));
    }, []);

    const selectOption = useCallback((stepIdx: number, value: ProfessionalSignalType | null) => {
        setAnswers(prev => {
            const next = [...prev];
            next[stepIdx] = value;
            return next;
        });
    }, []);

    const reset = useCallback(() => {
        setStepIndex(0);
        setAnswers(REVIEW_STEPS.map(() => null));
    }, []);

    const isSummaryStep = stepIndex === TOTAL_STEPS - 1;
    const canGoNext = stepIndex < TOTAL_STEPS - 1;
    const canGoBack = stepIndex > 0;

    return {
        stepIndex,
        totalSteps: TOTAL_STEPS,
        answers,
        goNext,
        goBack,
        selectOption,
        submit: () => submitMutation.mutate(),
        reset,
        isSubmitting: submitMutation.isPending,
        isSummaryStep,
        canGoNext,
        canGoBack,
    };
}
