/**
 * Indicador de progresso do modal de resposta (passo atual de total).
 *
 * @module ReviewResponseProgress
 * @author agendaflow.com.br
 */
'use client';

interface ReviewResponseProgressProps {
    currentStep: number;
    totalSteps: number;
    className?: string;
}

export function ReviewResponseProgress({
    currentStep,
    totalSteps,
    className,
}: ReviewResponseProgressProps) {
    return (
        <p className={className} aria-live="polite">
            Passo {currentStep + 1} de {totalSteps}
        </p>
    );
}
