/**
 * Modal progressivo para montar e enviar a resposta (sinal) do profissional.
 * Uma pergunta por tela; último passo é resumo + Enviar.
 * Chama POST /professional/me/appointments/:id/signal.
 *
 * @module ReviewResponseModal
 * @author agendaflow.com.br
 */
'use client';

import { showToast } from '@/lib/errors/handler';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useReviewResponseModal } from '../_hooks/useReviewResponseModal';
import { REVIEW_STEPS, getSignalsFromStepAnswers } from '../_utils/review-response-steps';
import { ReviewResponseProgress } from './ReviewResponseProgress';
import { ReviewResponseStep } from './ReviewResponseStep';

interface ReviewResponseModalProps {
    open: boolean;
    appointmentId: string | null;
    serviceName?: string | null;
    clientName?: string | null;
    onClose: () => void;
}

export function ReviewResponseModal({
    open,
    appointmentId,
    serviceName,
    clientName,
    onClose,
}: ReviewResponseModalProps) {
    const {
        stepIndex,
        totalSteps,
        answers,
        goNext,
        goBack,
        selectOption,
        submit,
        reset,
        isSubmitting,
        isSummaryStep,
        canGoBack,
        canGoNext,
    } = useReviewResponseModal({
        appointmentId,
        onSuccess: () => {
            reset();
            onClose();
        },
    });

    const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
    const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

    useEffect(() => {
        if (!open) reset();
    }, [open, reset]);

    const handleClose = () => {
        reset();
        setConfirmSubmitOpen(false);
        setConfirmCancelOpen(false);
        onClose();
    };

    const handleConfirmCancel = () => {
        setConfirmCancelOpen(false);
        reset();
        setConfirmSubmitOpen(false);
        onClose();
        showToast({
            title: 'Avaliação cancelada',
            message: '',
            variant: 'success',
        });
    };

    const handleSelectOption = (value: Parameters<typeof selectOption>[1]) => {
        selectOption(stepIndex, value);
        if (stepIndex < REVIEW_STEPS.length) goNext();
    };

    if (!open) return null;

    const signals = getSignalsFromStepAnswers(answers);
    const summaryLabels = REVIEW_STEPS.flatMap((step, i) =>
        answers[i] ? [step.options.find(o => o.value === answers[i])?.label ?? answers[i]] : [],
    );

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-response-modal-title"
            onClick={handleClose}
        >
            <div
                className="border-primary/15 bg-card relative w-full max-w-md overflow-hidden rounded-2xl border shadow-lg"
                onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={handleClose}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-3 right-3 z-10 rounded-lg p-1.5 transition-colors"
                    aria-label="Fechar"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="border-primary/10 from-primary/5 border-b bg-gradient-to-b to-transparent p-4 pt-8">
                    <h2
                        id="review-response-modal-title"
                        className="text-foreground flex items-center gap-2 text-lg font-semibold"
                    >
                        <MessageSquare className="text-primary h-5 w-5" />
                        Responder avaliação
                    </h2>
                    {(serviceName || clientName) && (
                        <p className="text-muted-foreground mt-1 text-sm">
                            {[serviceName, clientName].filter(Boolean).join(' · ')}
                        </p>
                    )}
                    <ReviewResponseProgress
                        currentStep={stepIndex}
                        totalSteps={totalSteps}
                        className="text-muted-foreground mt-2 text-xs"
                    />
                </div>

                <div className="min-h-[12rem] overflow-hidden p-4">
                    <AnimatePresence mode="wait">
                        {!isSummaryStep && stepIndex < REVIEW_STEPS.length && (
                            <motion.div
                                key={`step-${stepIndex}`}
                                initial={{ opacity: 0, x: 24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -24 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                className="w-full"
                            >
                                <ReviewResponseStep
                                    question={REVIEW_STEPS[stepIndex].question}
                                    options={REVIEW_STEPS[stepIndex].options}
                                    selectedValue={answers[stepIndex]}
                                    onSelect={handleSelectOption}
                                    optional={REVIEW_STEPS[stepIndex].optional}
                                />
                            </motion.div>
                        )}
                        {isSummaryStep && (
                            <motion.div
                                key="summary"
                                initial={{ opacity: 0, x: 24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -24 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                className="space-y-3"
                            >
                                <h3 className="text-foreground text-base font-medium">Resumo</h3>
                                {summaryLabels.length > 0 ? (
                                    <ul className="text-muted-foreground list-inside list-disc text-sm">
                                        {summaryLabels.map((label, i) => (
                                            <li key={i}>{label}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted-foreground text-sm">
                                        Nenhuma opção selecionada. Enviar mesmo assim registra a
                                        avaliação.
                                    </p>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="border-primary/10 flex justify-between gap-2 border-t p-4">
                    <div>
                        {canGoBack && (
                            <Button variant="outline" onClick={goBack} type="button">
                                Voltar
                            </Button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setConfirmCancelOpen(true)}
                            type="button"
                        >
                            Cancelar
                        </Button>
                        {canGoNext && !isSummaryStep && (
                            <Button
                                onClick={goNext}
                                type="button"
                                disabled={stepIndex === 0 && answers[0] == null}
                            >
                                Próximo
                            </Button>
                        )}
                        {isSummaryStep && (
                            <Button
                                onClick={() => setConfirmSubmitOpen(true)}
                                disabled={isSubmitting}
                                type="button"
                            >
                                {isSubmitting ? 'Enviando…' : 'Enviar'}
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmationDialog
                open={confirmSubmitOpen}
                onOpenChange={setConfirmSubmitOpen}
                title="Confirmar envio?"
                description="Deseja enviar esta avaliação? A ação não pode ser desfeita."
                confirmLabel="Enviar"
                cancelLabel="Voltar"
                icon={<Send className="h-4 w-4" />}
                onConfirm={() => {
                    setConfirmSubmitOpen(false);
                    submit();
                }}
            />

            <ConfirmationDialog
                open={confirmCancelOpen}
                onOpenChange={setConfirmCancelOpen}
                title="Cancelar avaliação?"
                description="Deseja sair sem enviar? As respostas não serão salvas."
                confirmLabel="Sim, cancelar"
                cancelLabel="Continuar"
                variant="destructive"
                icon={<XCircle className="h-4 w-4" />}
                onConfirm={handleConfirmCancel}
            />
        </div>
    );
}
