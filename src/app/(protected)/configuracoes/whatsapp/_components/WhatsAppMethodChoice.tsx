/**
 * Escolha do método de conexão: CoEx ou número exclusivo (Embedded Signup).
 *
 * @module WhatsAppMethodChoice
 * @author presencia.com.br
 */
'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { VerifiedBadge } from '@/lib/ui/verified-badge';
import { Bot, Check, ShieldCheck, Smartphone, Wifi, Zap } from 'lucide-react';

type Method = 'coex' | 'embedded_signup';

interface WhatsAppMethodChoiceProps {
    selectedMethod: Method | null;
    onSelectMethod: (method: Method) => void;
    onNext: () => void;
    onCancel: () => void;
}

const OPTIONS: {
    key: Method;
    subtitle?: string;
    title: string;
    description: string;
    badge: string;
    badgeTone: 'success' | 'primary';
    verified: boolean;
    features: { icon: typeof Check; text: string }[];
}[] = [
    {
        key: 'coex',
        subtitle: 'API compartilhada com o app',
        title: 'Usar meu número do WhatsApp Business',
        description:
            'Mantenha o WhatsApp Business no celular e use o Presencia ao mesmo tempo. Ideal para quem já atende pelo app.',
        badge: 'Mais barato',
        badgeTone: 'primary',
        verified: false,
        features: [
            { icon: Smartphone, text: 'Mantenha o WhatsApp Business no celular' },
            { icon: Zap, text: 'Usa o número que seus clientes já conhecem' },
        ],
    },
    {
        key: 'embedded_signup',
        title: 'Número exclusivo para o Presencia',
        description:
            'Um número só para automação, com API oficial Meta. Não é possível usar o app no celular para este número.',
        badge: 'Recomendado',
        badgeTone: 'success',
        verified: true,
        features: [
            { icon: ShieldCheck, text: 'API oficial Meta, mais estável' },
            { icon: Wifi, text: 'Não precisa estar online no celular' },
        ],
    },
];

export function WhatsAppMethodChoice({
    selectedMethod,
    onSelectMethod,
    onNext,
    onCancel,
}: WhatsAppMethodChoiceProps) {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
                {OPTIONS.map(opt => {
                    const selected = selectedMethod === opt.key;
                    return (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => onSelectMethod(opt.key)}
                            className={cn(
                                'group relative flex flex-col overflow-hidden rounded-2xl border p-5 text-left transition-all duration-200',
                                selected
                                    ? 'border-primary bg-primary/5 shadow-(--shadow-elevated)'
                                    : 'border-border-light bg-card/60 hover:border-primary/30 hover:bg-card hover:-translate-y-0.5 hover:shadow-(--shadow-card)',
                            )}
                        >
                            {selected && (
                                <div className="bg-primary/15 pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-3xl" />
                            )}

                            <div className="relative mb-4 flex items-start justify-between">
                                <div className="relative">
                                    <span className="bg-success-muted text-success flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105">
                                        <Smartphone className="h-5 w-5" strokeWidth={2.2} />
                                    </span>
                                    {opt.key === 'embedded_signup' && (
                                        <span className="bg-primary text-primary-foreground ring-card absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ring-2">
                                            <Bot className="h-3 w-3" />
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={cn(
                                            'rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                            opt.badgeTone === 'success'
                                                ? 'bg-success-muted text-success'
                                                : 'bg-primary/15 text-primary',
                                        )}
                                    >
                                        {opt.badge}
                                    </span>
                                    <span
                                        className={cn(
                                            'flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all',
                                            selected
                                                ? 'border-primary bg-primary'
                                                : 'border-border bg-background',
                                        )}
                                    >
                                        {selected && (
                                            <Check
                                                className="text-primary-foreground h-3 w-3"
                                                strokeWidth={3}
                                            />
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div className="relative">
                                {opt.subtitle && (
                                    <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                                        {opt.subtitle}
                                    </p>
                                )}
                                <h4 className="text-foreground mt-1 text-base font-semibold">
                                    {opt.title}
                                </h4>
                                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                                    {opt.description}
                                </p>
                            </div>

                            <ul className="border-border/60 relative mt-4 space-y-2 border-t pt-4">
                                {opt.verified && (
                                    <li className="text-foreground/80 text-xs">
                                        <VerifiedBadge label="API Oficial WhatsApp" size="sm" />
                                    </li>
                                )}
                                {opt.features.map(feature => (
                                    <li
                                        key={feature.text}
                                        className="text-foreground/80 flex items-start gap-2 text-xs"
                                    >
                                        <feature.icon className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                                        <span>{feature.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-muted-foreground text-xs">
                    Precisa de ajuda?{' '}
                    <a href="#" className="text-primary font-medium hover:underline">
                        Fale com o suporte
                    </a>
                </p>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="border-border-light bg-background text-foreground hover:bg-muted rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        disabled={!selectedMethod}
                        onClick={onNext}
                        className={cn(
                            'inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all',
                            selectedMethod
                                ? 'bg-primary-gradient text-primary-foreground shadow-sm hover:-translate-y-0.5 hover:opacity-90'
                                : 'bg-primary/40 text-primary-foreground/80 cursor-not-allowed',
                        )}
                    >
                        Continuar
                    </button>
                </div>
            </div>
        </div>
    );
}
