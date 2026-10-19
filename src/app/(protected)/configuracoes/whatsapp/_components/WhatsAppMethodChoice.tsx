/**
 * Escolha do método de conexão: API oficial da Meta (Embedded Signup, cobre
 * tanto coexistência quanto número novo — a escolha acontece dentro do próprio
 * popup da Meta) ou QR Code via Evolution API (não oficial).
 *
 * @module WhatsAppMethodChoice
 * @author presencia.com.br
 */
'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { VerifiedBadge } from '@/lib/ui/verified-badge';
import {
    ArrowRight,
    Bot,
    Check,
    MessageCircle,
    QrCode,
    ShieldCheck,
    Smartphone,
    Wallet,
    type LucideIcon,
} from 'lucide-react';

type Method = 'coex' | 'embedded_signup';

interface WhatsAppMethodChoiceProps {
    selectedMethod: Method | null;
    onSelectMethod: (method: Method) => void;
    onNext: () => void;
    onCancel: () => void;
    loading?: boolean;
    error?: string | null;
}

const OPTIONS: {
    key: Method;
    icon: LucideIcon;
    badgeIcon: LucideIcon;
    title: string;
    description: string;
    badge: string;
    badgeTone: 'success' | 'primary';
    verified: boolean;
    features: { icon: LucideIcon; text: string }[];
}[] = [
    {
        key: 'embedded_signup',
        icon: Smartphone,
        badgeIcon: MessageCircle,
        title: 'Conectar com a API oficial da Meta',
        description:
            'Durante a conexão você escolhe: manter o WhatsApp Business no celular ou registrar um número novo dedicado ao Presencia.',
        badge: 'Recomendado',
        badgeTone: 'success',
        verified: true,
        features: [
            { icon: Bot, text: 'Atendimento automatizado 24/7' },
            { icon: ShieldCheck, text: 'Escolha manter seu número ou usar um novo' },
        ],
    },
    {
        key: 'coex',
        icon: QrCode,
        badgeIcon: QrCode,
        title: 'Conectar via QR Code',
        description:
            'Escaneie um QR Code pra conectar seu WhatsApp Business, sem precisar de aprovação da Meta. Configuração mais rápida, mas não é a API oficial.',
        badge: 'Mais barato',
        badgeTone: 'primary',
        verified: false,
        features: [
            { icon: QrCode, text: 'Conecta em segundos, sem aprovação da Meta' },
            { icon: Wallet, text: 'Sem custo de número adicional' },
            { icon: Bot, text: 'Atendimento automatizado 24/7' },
        ],
    },
];

export function WhatsAppMethodChoice({
    selectedMethod,
    onSelectMethod,
    onNext,
    onCancel,
    loading = false,
    error = null,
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
                                    : 'border-border-light bg-card/60 hover:border-primary/30 hover:bg-primary/5 hover:-translate-y-0.5 hover:shadow-(--shadow-card)',
                            )}
                        >
                            {selected && (
                                <div className="bg-primary/15 pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full blur-3xl" />
                            )}

                            <div className="relative mb-4 flex items-start justify-between">
                                <div className="relative">
                                    <span className="bg-success-muted text-success flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-105">
                                        <opt.icon className="h-5 w-5" strokeWidth={2.2} />
                                    </span>
                                    <span className="bg-primary text-primary-foreground ring-card absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ring-2">
                                        <opt.badgeIcon className="h-3 w-3" />
                                    </span>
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
                                <h4 className="text-foreground text-base font-semibold">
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

            {error && (
                <div className="border-destructive/30 bg-destructive/5 rounded-xl border p-3">
                    <p className="text-destructive text-sm">{error}</p>
                </div>
            )}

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
                        disabled={loading}
                        className="border-border-light bg-background text-foreground hover:bg-muted rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        Voltar
                    </button>
                    <button
                        type="button"
                        disabled={!selectedMethod || loading}
                        onClick={onNext}
                        className={cn(
                            'inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-all',
                            selectedMethod && !loading
                                ? 'bg-primary-gradient text-primary-foreground shadow-sm hover:-translate-y-0.5 hover:opacity-90'
                                : 'bg-primary/40 text-primary-foreground/80 cursor-not-allowed',
                        )}
                    >
                        {loading ? 'Conectando…' : 'Conectar'}
                        {!loading && <ArrowRight className="h-4 w-4" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
