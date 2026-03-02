/**
 * Definição dos passos e opções do modal progressivo de resposta (avaliação).
 * Usado por useReviewResponseModal e ReviewResponseModal.
 *
 * @module review-response-steps
 * @author agendaflow.com.br
 */
import type { ProfessionalSignalType } from '@/lib/api-client';

export interface ReviewStepOption {
    value: ProfessionalSignalType;
    label: string;
}

export interface ReviewStepDef {
    id: string;
    question: string;
    options: ReviewStepOption[];
    /** Se true, o passo pode ser pulado (ex.: experiência com cliente). */
    optional?: boolean;
}

/** Passo 1: presença. Passo 2: experiência. Passo 3 é resumo (sem opções, apenas envio). */
export const REVIEW_STEPS: ReviewStepDef[] = [
    {
        id: 'attendance',
        question: 'O cliente compareceu ao atendimento?',
        options: [
            { value: 'on_time', label: 'Compareceu no horário' },
            { value: 'late', label: 'Compareceu atrasado' },
            { value: 'no_show_unreported', label: 'Não compareceu (não avisou)' },
        ],
    },
    {
        id: 'experience',
        question: 'Como foi a experiência com o cliente?',
        options: [
            { value: 'easy_client', label: 'Cliente fácil' },
            { value: 'difficult_client', label: 'Cliente difícil' },
            { value: 'great_client', label: 'Ótimo cliente' },
        ],
        optional: true,
    },
];

export const TOTAL_STEPS = REVIEW_STEPS.length + 1; // +1 for summary step

/**
 * Constrói o array de sinais a enviar a partir das respostas por passo.
 * stepAnswers[0] = sinal do passo 1 (attendance), stepAnswers[1] = passo 2 (experience).
 */
export function getSignalsFromStepAnswers(
    stepAnswers: (ProfessionalSignalType | null)[],
): ProfessionalSignalType[] {
    return stepAnswers.filter(
        (s): s is ProfessionalSignalType => s != null,
    );
}
