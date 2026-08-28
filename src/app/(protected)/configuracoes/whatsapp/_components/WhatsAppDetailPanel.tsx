/**
 * Painel de detalhe: estado vazio, wizard (escolha do método → integração → resultado) ou detalhe da conexão.
 *
 * @module WhatsAppDetailPanel
 * @author presencia.com.br
 */
'use client';

import type {
    WhatsAppConnectionListItem,
    WhatsAppDashboardStats,
    WhatsAppMessagingTier,
    WhatsAppQualityRating,
    WhatsAppTemplate,
} from '@/api/whatsapp';
import { formatApiDateLong, formatRelativeTime } from '@/app/(protected)/_utils/format-api-date';
import { cn } from '@/lib/ui/_utils/cn';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CalendarClock,
    Check,
    CircleAlert,
    Clock,
    ExternalLink,
    Gauge,
    MessageSquare,
    Minus,
    MoreVertical,
    Plus,
    RefreshCw,
    ShieldCheck,
    Smartphone,
    Star,
    Trash2,
    TrendingDown,
    TrendingUp,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { WizardStep } from '../_hooks/useWhatsAppConnections';
import { WhatsAppConnectionSelector } from './WhatsAppConnectionSelector';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppMethodChoice } from './WhatsAppMethodChoice';
import { WhatsAppQrCodeMock } from './WhatsAppQrCodeMock';

const META_BUSINESS_MANAGER_URL = 'https://business.facebook.com/wa/manage/phone-numbers/';

/** Sistema de tom único, reaproveitado nos cards de saúde, warnings e stats. */
type HealthTone = 'success' | 'warning' | 'destructive' | 'info' | 'primary';

const HEALTH_TONE: Record<
    HealthTone,
    { chip: string; dot: string; ring: string; icon: string; soft: string }
> = {
    success: {
        chip: 'bg-success-muted text-success',
        dot: 'bg-success',
        ring: 'ring-success/30',
        icon: 'text-success',
        soft: 'border-success/20 bg-success-muted/40',
    },
    warning: {
        chip: 'bg-warning-muted text-warning',
        dot: 'bg-warning',
        ring: 'ring-warning/30',
        icon: 'text-warning',
        soft: 'border-warning/20 bg-warning-muted/40',
    },
    destructive: {
        chip: 'bg-destructive/15 text-destructive',
        dot: 'bg-destructive',
        ring: 'ring-destructive/30',
        icon: 'text-destructive',
        soft: 'border-destructive/25 bg-destructive/10',
    },
    info: {
        chip: 'bg-info-muted text-info',
        dot: 'bg-info',
        ring: 'ring-info/30',
        icon: 'text-info',
        soft: 'border-info/20 bg-info-muted/40',
    },
    primary: {
        chip: 'bg-primary/15 text-primary',
        dot: 'bg-primary',
        ring: 'ring-primary/30',
        icon: 'text-primary',
        soft: 'border-primary/25 bg-primary/10',
    },
};

const NEUTRAL_TONE = {
    chip: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground/40',
    ring: 'ring-muted-foreground/20',
    icon: 'text-muted-foreground',
    soft: 'border-border bg-muted/40',
};

function resolveTone(tone: HealthTone | 'neutral') {
    return tone === 'neutral' ? NEUTRAL_TONE : HEALTH_TONE[tone];
}

const QUALITY_TONE: Record<WhatsAppQualityRating, { label: string; tone: HealthTone | 'neutral' }> =
    {
        high: { label: 'Alta qualidade', tone: 'success' },
        medium: { label: 'Qualidade média', tone: 'warning' },
        low: { label: 'Qualidade baixa', tone: 'destructive' },
        unknown: { label: 'Ainda não avaliada', tone: 'neutral' },
    };

const QUALITY_TREND_COPY: Record<'up' | 'down' | 'stable', { label: string; className: string }> = {
    up: { label: 'Melhorou', className: 'text-success' },
    down: { label: 'Piorou', className: 'text-destructive' },
    stable: { label: 'Estável', className: 'text-muted-foreground' },
};

function QualityTrendBadge({ trend }: { trend: 'up' | 'down' | 'stable' | null }) {
    if (!trend) return null;
    const Icon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
    const { label, className } = QUALITY_TREND_COPY[trend];
    return (
        <p className={cn('mt-1.5 flex items-center gap-1 text-[11px] font-medium', className)}>
            <Icon className="h-3 w-3" />
            {label} em relação a ontem
        </p>
    );
}

function formatResponseTime(seconds: number): string {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return rest > 0 ? `${minutes}m ${rest}s` : `${minutes}m`;
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function DashboardStatCard({
    icon: Icon,
    tone,
    label,
    value,
    deltaPct,
}: {
    icon: LucideIcon;
    tone: HealthTone;
    label: string;
    value: string;
    deltaPct: number | null;
}) {
    const t = HEALTH_TONE[tone];
    return (
        <div className="border-primary/15 bg-card rounded-2xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', t.chip)}>
                    <Icon className="h-4 w-4" />
                </span>
                {deltaPct !== null && (
                    <span
                        className={cn(
                            'rounded-full px-2 py-0.5 text-xs font-medium',
                            deltaPct >= 0
                                ? 'bg-success-muted text-success'
                                : 'bg-muted text-muted-foreground',
                        )}
                    >
                        {deltaPct > 0 ? '+' : ''}
                        {deltaPct}%
                    </span>
                )}
            </div>
            <p className="text-muted-foreground mt-3 text-xs font-medium">{label}</p>
            <p className="text-foreground mt-0.5 text-xl font-semibold">{value}</p>
        </div>
    );
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div>
            <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
                {label}
            </p>
            <p className="text-foreground mt-0.5 text-sm font-medium">{value}</p>
        </div>
    );
}

function VerificationStat({ status }: { status: string | null }) {
    const verified = status === 'verified';
    return (
        <div>
            <p
                className={cn(
                    'text-lg font-semibold',
                    verified ? 'text-success' : 'text-muted-foreground',
                )}
            >
                {verified ? 'Verificada' : 'Não verificada'}
            </p>
            {verified && <p className="text-muted-foreground mt-0.5 text-[11px]">Meta Business</p>}
        </div>
    );
}

function MessagingLimitStat({
    tier,
    trendPct,
}: {
    tier: WhatsAppMessagingTier | null;
    trendPct: number | null;
}) {
    if (!tier) {
        return <p className="text-muted-foreground text-sm">Ainda não disponível</p>;
    }
    const trendLabel = trendPct !== null && (
        <p className="text-muted-foreground mt-1 text-[11px]">
            {trendPct > 0 ? '+' : ''}
            {trendPct}% em relação a ontem
        </p>
    );
    if (tier.current === null) {
        return (
            <div>
                <p className="text-foreground text-lg font-semibold">Ilimitado</p>
                <p className="text-muted-foreground mt-0.5 text-[11px]">
                    {tier.usedToday.toLocaleString('pt-BR')} conversas hoje
                </p>
                {trendLabel}
            </div>
        );
    }
    const pct = Math.min(100, Math.round((tier.usedToday / tier.current) * 100));
    return (
        <div>
            <p className="text-foreground text-lg font-semibold">
                {tier.current.toLocaleString('pt-BR')}/dia
            </p>
            {tier.next && (
                <p className="text-muted-foreground mt-0.5 text-[11px]">
                    Próximo tier: {tier.next.toLocaleString('pt-BR')}/dia
                </p>
            )}
            <div className="bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full">
                <div
                    className={cn('h-full rounded-full', pct >= 80 ? 'bg-warning' : 'bg-primary')}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <p className="text-muted-foreground mt-1 text-[10px]">
                {tier.usedToday.toLocaleString('pt-BR')} usadas hoje
            </p>
            {trendLabel}
        </div>
    );
}

function WarningItem({
    tone,
    icon: Icon,
    title,
    description,
    action,
}: {
    tone: HealthTone;
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: { label: string; onClick?: () => void; href?: string };
}) {
    const t = HEALTH_TONE[tone];
    return (
        <div className={cn('flex items-start gap-3 rounded-xl border p-3', t.soft)}>
            <div
                className={cn(
                    'bg-card mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                    t.icon,
                )}
            >
                <Icon className="h-4 w-4" strokeWidth={2.4} />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-foreground text-sm font-medium">{title}</p>
                {description && (
                    <p className="text-muted-foreground mt-0.5 text-[12px] leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
            {action &&
                (action.href ? (
                    <a
                        href={action.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-primary/15 bg-card hover:bg-muted shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors"
                    >
                        {action.label}
                    </a>
                ) : (
                    <button
                        type="button"
                        onClick={action.onClick}
                        className="border-primary/15 bg-card hover:bg-muted shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors"
                    >
                        {action.label}
                    </button>
                ))}
        </div>
    );
}

const STEPPER_LABELS = ['Tipo de conexão', 'Pronto'] as const;

function WizardStepper({ current }: { current: 1 | 2 }) {
    return (
        <div className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
            {STEPPER_LABELS.map((label, index) => {
                const step = (index + 1) as 1 | 2;
                const reached = step <= current;
                return (
                    <div key={label} className="flex items-center gap-2">
                        {index > 0 && <div className="bg-border mx-1 h-px w-8" aria-hidden />}
                        <span
                            className={cn(
                                'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold',
                                reached
                                    ? 'bg-primary text-primary-foreground'
                                    : 'border-border bg-background border',
                            )}
                        >
                            {step}
                        </span>
                        <span className={reached ? 'text-foreground' : undefined}>{label}</span>
                    </div>
                );
            })}
        </div>
    );
}

interface WhatsAppDetailPanelProps {
    connections: WhatsAppConnectionListItem[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onSetDefault: (id: string) => void;
    onDelete: (id: string) => void;
    onRefresh: () => void;
    refreshing: boolean;
    isAddMode: boolean;
    wizardStep: WizardStep;
    resultMessage: string;
    selectedConnection: WhatsAppConnectionListItem | null;
    onStartAdd: () => void;
    onWizardStep: (step: WizardStep) => void;
    onExitAddMode: () => void;
    onLaunchMetaSignup: (method: 'coex' | 'embedded_signup') => void;
    launchLoading: boolean;
    launchError: string | null;
    onSimulateEvolutionConnection: () => void;
    selectedMethod: 'coex' | 'embedded_signup' | null;
    onSelectMethod: (method: 'coex' | 'embedded_signup') => void;
    pausedTemplates: WhatsAppTemplate[];
    dashboardStats: WhatsAppDashboardStats | null;
    onEditTemplate: () => void;
}

function connectionTypeLabel(type: string): string {
    return type === 'coex' ? 'QR Code (não oficial)' : 'API oficial Meta';
}

function statusLabel(status: string): string {
    const map: Record<string, string> = {
        pending_verification: 'Verificação pendente',
        connected: 'Conectado',
        disconnected: 'Desconectado',
        error: 'Erro',
    };
    return map[status] ?? status;
}

export function WhatsAppDetailPanel({
    connections,
    selectedId,
    onSelect,
    onSetDefault,
    onDelete,
    onRefresh,
    refreshing,
    isAddMode,
    wizardStep,
    resultMessage,
    selectedConnection,
    onStartAdd,
    onWizardStep,
    onExitAddMode,
    onLaunchMetaSignup,
    launchLoading,
    launchError,
    onSimulateEvolutionConnection,
    selectedMethod,
    onSelectMethod,
    pausedTemplates,
    dashboardStats,
    onEditTemplate,
}: WhatsAppDetailPanelProps) {
    const [showQrMock, setShowQrMock] = useState(false);
    const [connectionToDelete, setConnectionToDelete] = useState<WhatsAppConnectionListItem | null>(
        null,
    );

    // Wizard reinicia (startAddMode/exitAddMode) sempre zerando selectedMethod —
    // usa esse sinal pra também sair da tela de QR Code, senão reabrir o fluxo
    // pode cair direto nela por causa de estado antigo.
    useEffect(() => {
        if (selectedMethod === null) setShowQrMock(false);
    }, [selectedMethod]);

    if (connections.length === 0 && !isAddMode) {
        return (
            <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                    <div className="relative mb-2">
                        <div className="bg-success/20 absolute inset-0 -z-10 animate-pulse rounded-3xl blur-2xl" />
                        <div className="bg-success-muted flex h-20 w-20 items-center justify-center rounded-2xl shadow-sm">
                            <WhatsAppIcon className="text-success h-10 w-10" />
                        </div>
                    </div>
                    <h2 className="text-foreground max-w-md text-xl font-semibold text-balance">
                        Conecte seu primeiro número WhatsApp para o Presencia começar a trabalhar.
                    </h2>
                    <p className="text-muted-foreground max-w-md text-sm">
                        Escolha entre usar o mesmo número do WhatsApp Business ou um número
                        exclusivo para o Presencia.
                    </p>
                    <Button
                        type="button"
                        onClick={onStartAdd}
                        className="bg-primary-gradient text-primary-foreground mt-2 gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
                    >
                        Conectar seu primeiro número WhatsApp
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                    <div className="text-muted-foreground mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs">
                        <span className="flex items-center gap-1.5">
                            <Check className="text-success h-3.5 w-3.5" /> Seguro
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Check className="text-success h-3.5 w-3.5" /> Configuração em 2 min
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Check className="text-success h-3.5 w-3.5" /> Sem cartão
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    if (isAddMode) {
        if (wizardStep === 'method') {
            return (
                <div className="flex flex-1 flex-col">
                    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
                        <WizardStepper current={1} />
                        <h3 className="text-foreground mt-5 text-lg font-semibold">
                            {showQrMock ? 'Escaneie o QR Code' : 'Como deseja conectar?'}
                        </h3>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {showQrMock
                                ? 'Use o WhatsApp no celular que vai ficar conectado.'
                                : 'Escolha o tipo de conexão com o WhatsApp.'}
                        </p>
                        <div
                            className="from-primary/30 mt-4 h-px w-[60%] bg-linear-to-r to-transparent"
                            aria-hidden
                        />
                        <div className="mt-6">
                            {showQrMock ? (
                                <WhatsAppQrCodeMock
                                    onBack={() => setShowQrMock(false)}
                                    onSimulateConnected={onSimulateEvolutionConnection}
                                />
                            ) : (
                                <WhatsAppMethodChoice
                                    selectedMethod={selectedMethod}
                                    onSelectMethod={onSelectMethod}
                                    onNext={() => {
                                        if (!selectedMethod) return;
                                        if (selectedMethod === 'embedded_signup') {
                                            onLaunchMetaSignup(selectedMethod);
                                        } else {
                                            setShowQrMock(true);
                                        }
                                    }}
                                    onCancel={onExitAddMode}
                                    loading={launchLoading}
                                    error={launchError}
                                />
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        if (wizardStep === 'result') {
            return (
                <div className="flex flex-1 flex-col">
                    <WizardStepper current={2} />
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                        <div className="bg-destructive/10 flex h-14 w-14 items-center justify-center rounded-full">
                            <Smartphone className="text-destructive h-8 w-8" />
                        </div>
                        <h3 className="text-foreground text-lg font-semibold">
                            Não foi possível conectar
                        </h3>
                        <p className="text-muted-foreground text-center text-sm">
                            {resultMessage ||
                                'Verifique se o número está elegível para a API e tente novamente.'}
                        </p>
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={onExitAddMode}>
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                onClick={() => onWizardStep('method')}
                                className="bg-primary-gradient text-primary-foreground hover:opacity-90"
                            >
                                Tentar novamente
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }
    }

    if (selectedConnection) {
        const qualityTone = resolveTone(QUALITY_TONE[selectedConnection.qualityRating].tone);
        const messagingUsedPct = selectedConnection.messagingTier?.current
            ? Math.round(
                  (selectedConnection.messagingTier.usedToday /
                      selectedConnection.messagingTier.current) *
                      100,
              )
            : null;
        const messagingTone = resolveTone(
            messagingUsedPct !== null && messagingUsedPct >= 80 ? 'warning' : 'info',
        );
        const verificationTone = resolveTone(
            selectedConnection.businessVerificationStatus === 'verified' ? 'success' : 'neutral',
        );
        const totalWarnings = pausedTemplates.length + (selectedConnection.blockers ?? []).length;

        return (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div className="flex-1 p-4 sm:p-6">
                    {dashboardStats && (
                        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <DashboardStatCard
                                icon={MessageSquare}
                                tone="success"
                                label="Conversas hoje"
                                value={dashboardStats.conversationsToday.toLocaleString('pt-BR')}
                                deltaPct={dashboardStats.conversationsDeltaPct}
                            />
                            <DashboardStatCard
                                icon={CalendarClock}
                                tone="info"
                                label="Agendamentos"
                                value={dashboardStats.appointmentsToday.toLocaleString('pt-BR')}
                                deltaPct={dashboardStats.appointmentsDeltaPct}
                            />
                            <DashboardStatCard
                                icon={Clock}
                                tone="primary"
                                label="Tempo médio de resposta"
                                value={
                                    dashboardStats.avgResponseTimeSeconds !== null
                                        ? formatResponseTime(dashboardStats.avgResponseTimeSeconds)
                                        : 'Sem dado ainda'
                                }
                                deltaPct={dashboardStats.avgResponseTimeDeltaPct}
                            />
                        </div>
                    )}

                    <div className="border-primary/15 from-success-muted/40 via-card to-card overflow-hidden rounded-2xl border bg-linear-to-br">
                        <div className="flex flex-wrap items-center gap-4 p-5">
                            <div className="relative shrink-0">
                                <div className="bg-success-muted flex h-14 w-14 items-center justify-center rounded-2xl">
                                    <WhatsAppIcon className="text-success h-6 w-6" />
                                </div>
                                {selectedConnection.status === 'connected' && (
                                    <span className="bg-success ring-card absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-2">
                                        <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />
                                    </span>
                                )}
                            </div>

                            <div className="min-w-[200px] flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    {connections.length > 1 ? (
                                        <WhatsAppConnectionSelector
                                            connections={connections}
                                            selectedId={selectedId}
                                            onSelect={onSelect}
                                        />
                                    ) : (
                                        <h3 className="text-foreground text-base font-semibold">
                                            {selectedConnection.displayName ??
                                                selectedConnection.phoneNumberMasked}
                                        </h3>
                                    )}
                                    <span
                                        className={cn(
                                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                                            selectedConnection.status === 'connected'
                                                ? 'bg-success-muted text-success'
                                                : 'bg-muted text-muted-foreground',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'h-1.5 w-1.5 rounded-full',
                                                selectedConnection.status === 'connected'
                                                    ? 'bg-success'
                                                    : 'bg-muted-foreground',
                                            )}
                                        />
                                        {statusLabel(selectedConnection.status)}
                                    </span>
                                    <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold">
                                        {connectionTypeLabel(selectedConnection.connectionType)}
                                    </span>
                                </div>
                                <p className="text-muted-foreground mt-1 font-mono text-sm">
                                    {selectedConnection.phoneNumberMasked}
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onRefresh}
                                    disabled={refreshing}
                                    title="Atualizar dados da Meta"
                                    className="border-primary/15 bg-card hover:bg-muted flex h-9 w-9 items-center justify-center rounded-xl border disabled:opacity-50"
                                >
                                    <RefreshCw
                                        className={cn('h-4 w-4', refreshing && 'animate-spin')}
                                    />
                                </button>
                                {selectedConnection.connectionType !== 'coex' && (
                                    <a
                                        href={META_BUSINESS_MANAGER_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border-primary/15 bg-card hover:bg-muted rounded-xl border px-4 py-2.5 text-sm font-medium"
                                    >
                                        Gerenciar
                                    </a>
                                )}
                                <DropdownMenu
                                    hideChevron
                                    triggerSize="icon"
                                    options={[
                                        ...(!selectedConnection.isDefault
                                            ? [
                                                  {
                                                      label: 'Definir como padrão',
                                                      Icon: <Star className="h-4 w-4" />,
                                                      onClick: () =>
                                                          onSetDefault(selectedConnection.id),
                                                  },
                                              ]
                                            : []),
                                        {
                                            label: 'Desconectar',
                                            Icon: <Trash2 className="h-4 w-4" />,
                                            onClick: () =>
                                                setConnectionToDelete(selectedConnection),
                                        },
                                    ]}
                                >
                                    <span className="border-primary/15 bg-card hover:bg-muted flex h-9 w-9 items-center justify-center rounded-xl border">
                                        <MoreVertical className="h-4 w-4" />
                                    </span>
                                </DropdownMenu>
                            </div>
                        </div>

                        <div className="border-primary/10 bg-background/40 grid gap-4 border-t px-5 py-4 sm:grid-cols-4">
                            <MetaRow
                                label="Conectado em"
                                value={formatApiDateLong(selectedConnection.connectedAt)}
                            />
                            <MetaRow
                                label="Última sincronização"
                                value={capitalize(
                                    selectedConnection.lastHealthCheckAt
                                        ? formatRelativeTime(selectedConnection.lastHealthCheckAt)
                                        : 'nunca',
                                )}
                            />
                            <MetaRow
                                label="Assinatura"
                                value={capitalize(selectedConnection.planCode ?? 'não disponível')}
                            />
                            <MetaRow
                                label="Bot"
                                value={
                                    selectedConnection.botActive === null ? (
                                        'Não disponível'
                                    ) : selectedConnection.botActive ? (
                                        <span className="text-success">Ativo</span>
                                    ) : (
                                        'Inativo'
                                    )
                                }
                            />
                        </div>

                        {selectedConnection.connectionType !== 'coex' && (
                            <div className="border-primary/10 bg-background/60 border-t px-5 py-5">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={cn(
                                                'flex h-8 w-8 items-center justify-center rounded-lg',
                                                qualityTone.chip,
                                            )}
                                        >
                                            <Activity className="h-4 w-4" strokeWidth={2.4} />
                                        </div>
                                        <div>
                                            <p className="text-foreground text-sm font-semibold">
                                                Saúde do número
                                            </p>
                                            <p className="text-muted-foreground text-[11px]">
                                                Dados retornados pela Meta
                                                {selectedConnection.lastHealthCheckAt &&
                                                    ` · atualizado ${formatRelativeTime(selectedConnection.lastHealthCheckAt)}`}
                                            </p>
                                        </div>
                                    </div>
                                    <a
                                        href={META_BUSINESS_MANAGER_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border-primary/15 bg-card hover:bg-muted flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium"
                                    >
                                        Meta Business Manager
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>

                                <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                    <div className="border-primary/15 bg-card rounded-xl border p-3">
                                        <div className="mb-1.5 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <Gauge
                                                    className={cn('h-3.5 w-3.5', qualityTone.icon)}
                                                    strokeWidth={2.4}
                                                />
                                                <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
                                                    Quality rating
                                                </p>
                                            </div>
                                            <span
                                                className={cn(
                                                    'h-2 w-2 rounded-full ring-2',
                                                    qualityTone.dot,
                                                    qualityTone.ring,
                                                )}
                                            />
                                        </div>
                                        <p className="text-foreground text-lg font-semibold">
                                            {QUALITY_TONE[selectedConnection.qualityRating].label}
                                        </p>
                                        <p className="text-muted-foreground mt-0.5 text-[11px]">
                                            Baseado nos últimos 7 dias
                                        </p>
                                        <QualityTrendBadge
                                            trend={selectedConnection.qualityRatingTrend}
                                        />
                                    </div>

                                    <div className="border-primary/15 bg-card rounded-xl border p-3">
                                        <div className="mb-1.5 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <ShieldCheck
                                                    className={cn(
                                                        'h-3.5 w-3.5',
                                                        verificationTone.icon,
                                                    )}
                                                    strokeWidth={2.4}
                                                />
                                                <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
                                                    Verificação da empresa
                                                </p>
                                            </div>
                                            <span
                                                className={cn(
                                                    'h-2 w-2 rounded-full ring-2',
                                                    verificationTone.dot,
                                                    verificationTone.ring,
                                                )}
                                            />
                                        </div>
                                        <VerificationStat
                                            status={selectedConnection.businessVerificationStatus}
                                        />
                                    </div>

                                    <div className="border-primary/15 bg-card rounded-xl border p-3">
                                        <div className="mb-1.5 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <TrendingUp
                                                    className={cn(
                                                        'h-3.5 w-3.5',
                                                        messagingTone.icon,
                                                    )}
                                                    strokeWidth={2.4}
                                                />
                                                <p className="text-muted-foreground text-[11px] font-medium tracking-wider uppercase">
                                                    Limite de mensagens
                                                </p>
                                            </div>
                                            <span
                                                className={cn(
                                                    'h-2 w-2 rounded-full ring-2',
                                                    messagingTone.dot,
                                                    messagingTone.ring,
                                                )}
                                            />
                                        </div>
                                        <MessagingLimitStat
                                            tier={selectedConnection.messagingTier}
                                            trendPct={selectedConnection.messagingUsageTrendPct}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                                            Warnings da Meta
                                        </p>
                                        {totalWarnings > 0 && (
                                            <span className="bg-warning-muted text-warning rounded-full px-2 py-0.5 text-[10px] font-semibold">
                                                {totalWarnings}{' '}
                                                {totalWarnings === 1 ? 'alerta' : 'alertas'}
                                            </span>
                                        )}
                                    </div>

                                    {totalWarnings === 0 ? (
                                        <div
                                            className={cn(
                                                'flex items-center gap-3 rounded-xl border p-3',
                                                HEALTH_TONE.success.soft,
                                            )}
                                        >
                                            <Check
                                                className={cn('h-4 w-4', HEALTH_TONE.success.icon)}
                                                strokeWidth={3}
                                            />
                                            <p className="text-foreground text-sm">
                                                Nenhum alerta ativo. Seu número está saudável.
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {pausedTemplates.map(t => (
                                                <WarningItem
                                                    key={t.id}
                                                    tone="destructive"
                                                    icon={CircleAlert}
                                                    title={`Template ${t.name} ${t.status === 'PAUSED' ? 'pausado' : 'desativado'}`}
                                                    description={`A Meta ${t.status === 'PAUSED' ? 'pausou' : 'desativou'} este template. Ajuste o conteúdo e reenvie para aprovação.`}
                                                    action={{
                                                        label: 'Editar template',
                                                        onClick: onEditTemplate,
                                                    }}
                                                />
                                            ))}
                                            {(selectedConnection.blockers ?? []).map(
                                                (blocker, index) => {
                                                    const tone: HealthTone =
                                                        blocker.entity === 'BUSINESS' ||
                                                        blocker.entity === 'APP'
                                                            ? 'destructive'
                                                            : 'warning';
                                                    return (
                                                        <WarningItem
                                                            key={`${blocker.code}-${index}`}
                                                            tone={tone}
                                                            icon={
                                                                tone === 'destructive'
                                                                    ? CircleAlert
                                                                    : AlertTriangle
                                                            }
                                                            title={blocker.message}
                                                            description={blocker.solution}
                                                            action={
                                                                blocker.actionUrl
                                                                    ? {
                                                                          label: 'Resolver na Meta',
                                                                          href: blocker.actionUrl,
                                                                      }
                                                                    : undefined
                                                            }
                                                        />
                                                    );
                                                },
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onStartAdd}
                        className="border-border hover:border-primary/50 hover:bg-primary/5 hover:text-primary text-muted-foreground bg-background/40 mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-6 text-sm font-medium transition-all"
                    >
                        <Plus className="h-4 w-4" />
                        Conectar outro número
                    </button>
                </div>

                <ConfirmationDialog
                    open={!!connectionToDelete}
                    onOpenChange={open => !open && setConnectionToDelete(null)}
                    title="Desconectar número?"
                    description={
                        connectionToDelete
                            ? `Desconectar ${connectionToDelete.phoneNumberMasked}? Você poderá reconectar depois.`
                            : ''
                    }
                    confirmLabel="Desconectar"
                    cancelLabel="Cancelar"
                    onConfirm={() => {
                        if (connectionToDelete) {
                            onDelete(connectionToDelete.id);
                            setConnectionToDelete(null);
                        }
                    }}
                    variant="destructive"
                    icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">
                    Selecione uma conexão ou adicione um número.
                </p>
            </div>
        </div>
    );
}
