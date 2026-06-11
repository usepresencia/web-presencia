/**
 * Apresentação de um passo do modal: pergunta + opções clicáveis.
 *
 * @module ReviewResponseStep
 * @author agendaflow.com.br
 */
'use client';

import type { ProfessionalSignalType } from '@/api/appointments';
import { cn } from '@/lib/ui/_utils/cn';

export interface ReviewResponseStepOption {
    value: ProfessionalSignalType;
    label: string;
}

interface ReviewResponseStepProps {
    question: string;
    options: ReviewResponseStepOption[];
    selectedValue: ProfessionalSignalType | null;
    onSelect: (value: ProfessionalSignalType) => void;
    optional?: boolean;
}

export function ReviewResponseStep({
    question,
    options,
    selectedValue,
    onSelect,
    optional,
}: ReviewResponseStepProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-foreground text-base font-medium">
                {question}
                {optional && (
                    <span className="text-muted-foreground ml-1.5 text-sm font-normal">
                        (opcional)
                    </span>
                )}
            </h3>
            <div className="flex flex-wrap gap-2">
                {options.map(opt => (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onSelect(opt.value)}
                        className={cn(
                            'rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                            selectedValue === opt.value
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-input bg-background hover:bg-muted',
                        )}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
