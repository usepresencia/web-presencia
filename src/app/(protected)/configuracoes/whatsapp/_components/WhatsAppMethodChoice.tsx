/**
 * Escolha do método de conexão: CoEx ou número exclusivo (Embedded Signup).
 *
 * @module WhatsAppMethodChoice
 * @author agendaflow.com.br
 */
'use client';

import { Button } from '@/lib/ui/button';
import { Smartphone } from 'lucide-react';

interface WhatsAppMethodChoiceProps {
    selectedMethod: 'coex' | 'embedded_signup' | null;
    onSelectMethod: (method: 'coex' | 'embedded_signup') => void;
    onNext: () => void;
    onCancel: () => void;
}

export function WhatsAppMethodChoice({
    selectedMethod,
    onSelectMethod,
    onNext,
    onCancel,
}: WhatsAppMethodChoiceProps) {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <button
                    type="button"
                    onClick={() => onSelectMethod('coex')}
                    className={`flex flex-col items-start rounded-lg border p-5 text-left transition-colors ${
                        selectedMethod === 'coex'
                            ? 'border-accent bg-secondary'
                            : 'border-border-light bg-muted/30 hover:border-primary/30 hover:bg-muted/50'
                    }`}
                >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-success-muted">
                        <Smartphone className="h-5 w-5 text-success" />
                    </div>
                    <h4 className="font-semibold text-foreground">
                        Usar meu número do WhatsApp Business.
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Mantenha o WhatsApp Business no celular e use o Presencia ao
                        mesmo tempo. Ideal para quem já atende pelo app.
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => onSelectMethod('embedded_signup')}
                    className={`flex flex-col items-start rounded-lg border p-5 text-left transition-colors ${
                        selectedMethod === 'embedded_signup'
                            ? 'border-accent bg-secondary'
                            : 'border-border-light bg-muted/30 hover:border-primary/30 hover:bg-muted/50'
                    }`}
                >
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-success-muted">
                        <Smartphone className="h-5 w-5 text-success" />
                    </div>
                    <h4 className="font-semibold text-foreground">
                        Número exclusivo para o Presencia.
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Um número só para automação. Não é possivel usar o app no celular
                        para este número.
                    </p>
                </button>
            </div>

            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancelar
                </Button>
                <Button
                    type="button"
                    disabled={!selectedMethod}
                    onClick={onNext}
                    className="bg-primary-gradient text-white hover:opacity-90 disabled:opacity-50"
                >
                    Continuar
                </Button>
            </div>
        </div>
    );
}
