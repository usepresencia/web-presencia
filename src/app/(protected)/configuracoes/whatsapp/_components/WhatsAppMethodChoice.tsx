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
                    <div className="bg-success-muted mb-3 flex h-10 w-10 items-center justify-center rounded-lg">
                        <Smartphone className="text-success h-5 w-5" />
                    </div>
                    <h4 className="text-foreground font-semibold">
                        Usar meu número do WhatsApp Business.
                    </h4>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Mantenha o WhatsApp Business no celular e use o Presencia ao mesmo tempo.
                        Ideal para quem já atende pelo app.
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
                    <div className="bg-success-muted mb-3 flex h-10 w-10 items-center justify-center rounded-lg">
                        <Smartphone className="text-success h-5 w-5" />
                    </div>
                    <h4 className="text-foreground font-semibold">
                        Número exclusivo para o Presencia.
                    </h4>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Um número só para automação. Não é possivel usar o app no celular para este
                        número.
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
                    className="bg-primary-gradient text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                    Continuar
                </Button>
            </div>
        </div>
    );
}
