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
import { VerifiedBadge } from '@/lib/ui/verified-badge';
import {
    ArrowRight,
    Check,
    ExternalLink,
    Minus,
    MoreVertical,
    RefreshCw,
    Smartphone,
    Star,
    Trash2,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { WizardStep } from '../_hooks/useWhatsAppConnections';
import { WhatsAppConnectionSelector } from './WhatsAppConnectionSelector';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppMethodChoice } from './WhatsAppMethodChoice';
import { WhatsAppQrCodeMock } from './WhatsAppQrCodeMock';

const META_BUSINESS_MANAGER_URL = 'https://business.facebook.com/wa/manage/phone-numbers/';

const QUALITY_TONE: Record<WhatsAppQualityRating, { label: string; dot: string; text: string }> = {
    high: { label: 'Alta qualidade', dot: 'bg-success', text: 'text-success' },
    medium: { label: 'Qualidade média', dot: 'bg-warning', text: 'text-warning' },
    low: { label: 'Qualidade baixa', dot: 'bg-destructive', text: 'text-destructive' },
    unknown: {
        label: 'Ainda não avaliada',
        dot: 'bg-muted-foreground/40',
        text: 'text-muted-foreground',
    },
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
        <p className={cn('mt-1 flex items-center gap-1 text-xs font-medium', className)}>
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

function DashboardStatCard({
    label,
    value,
    deltaPct,
}: {
    label: string;
    value: string;
    deltaPct: number | null;
}) {
    return (
        <div className="border-primary/15 bg-card rounded-xl border p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-muted-foreground text-xs font-medium">{label}</p>
                {deltaPct !== null && (
                    <span
                        className={cn(
                            'rounded-full px-1.5 py-0.5 text-xs font-medium',
                            deltaPct >= 0
                                ? 'bg-success-muted text-success'
                                : 'bg-destructive/10 text-destructive',
                        )}
                    >
                        {deltaPct > 0 ? '+' : ''}
                        {deltaPct}%
                    </span>
                )}
            </div>
            <p className="text-foreground mt-1 text-xl font-semibold">{value}</p>
        </div>
    );
}

function VerificationStat({ status }: { status: string | null }) {
    if (status === 'verified') {
        return <VerifiedBadge label="Negócio verificado" size="sm" />;
    }
    return <span className="text-muted-foreground text-sm">Não verificado</span>;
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
        <p className="text-muted-foreground mt-1 text-xs">
            {trendPct > 0 ? '+' : ''}
            {trendPct}% em relação a ontem
        </p>
    );
    if (tier.current === null) {
        return (
            <div>
                <p className="text-foreground text-sm font-medium">Ilimitado</p>
                <p className="text-muted-foreground text-xs">
                    {tier.usedToday.toLocaleString('pt-BR')} conversas hoje
                </p>
                {trendLabel}
            </div>
        );
    }
    const pct = Math.min(100, Math.round((tier.usedToday / tier.current) * 100));
    return (
        <div>
            <p className="text-foreground text-sm font-medium">
                {tier.usedToday.toLocaleString('pt-BR')} de {tier.current.toLocaleString('pt-BR')}{' '}
                hoje
            </p>
            <div className="bg-muted mt-1.5 h-1.5 w-full overflow-hidden rounded-full">
                <div
                    className="bg-primary h-full rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                />
            </div>
            {trendLabel}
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
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border shadow-sm">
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
                <div className="border-primary/15 bg-card flex flex-1 flex-col border shadow-sm">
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
                <div className="border-primary/15 bg-card flex flex-1 flex-col border shadow-sm">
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
        return (
            <div className="border-primary/15 bg-card flex flex-1 flex-col border shadow-sm">
                {dashboardStats && (
                    <div className="grid grid-cols-1 gap-3 px-4 pt-4 sm:grid-cols-3 sm:px-6">
                        <DashboardStatCard
                            label="Conversas hoje"
                            value={dashboardStats.conversationsToday.toLocaleString('pt-BR')}
                            deltaPct={dashboardStats.conversationsDeltaPct}
                        />
                        <DashboardStatCard
                            label="Agendamentos"
                            value={dashboardStats.appointmentsToday.toLocaleString('pt-BR')}
                            deltaPct={dashboardStats.appointmentsDeltaPct}
                        />
                        <DashboardStatCard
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
                <div className="flex items-start justify-between gap-4 px-4 pt-4 sm:px-6">
                    <div className="flex items-start gap-3">
                        <div className="relative shrink-0">
                            <div className="bg-success-muted flex h-12 w-12 items-center justify-center rounded-2xl">
                                <WhatsAppIcon className="text-success h-6 w-6" />
                            </div>
                            {selectedConnection.status === 'connected' && (
                                <span className="bg-success ring-card absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full ring-2">
                                    <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                                </span>
                            )}
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                {connections.length > 1 ? (
                                    <WhatsAppConnectionSelector
                                        connections={connections}
                                        selectedId={selectedId}
                                        onSelect={onSelect}
                                    />
                                ) : (
                                    <h3 className="text-foreground text-lg font-semibold">
                                        {selectedConnection.displayName ??
                                            selectedConnection.phoneNumberMasked}
                                    </h3>
                                )}
                                <span
                                    className={cn(
                                        'rounded-full px-2 py-0.5 text-xs font-medium',
                                        selectedConnection.status === 'connected'
                                            ? 'bg-success-muted text-success'
                                            : 'bg-muted text-muted-foreground',
                                    )}
                                >
                                    {statusLabel(selectedConnection.status)}
                                </span>
                                <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-medium">
                                    {connectionTypeLabel(selectedConnection.connectionType)}
                                </span>
                            </div>
                            <p className="text-muted-foreground mt-0.5 text-sm">
                                {selectedConnection.phoneNumberMasked}
                            </p>
                        </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={refreshing}
                            title="Atualizar dados da Meta"
                            className="border-primary/15 hover:bg-muted flex h-9 w-9 items-center justify-center rounded-full border disabled:opacity-50"
                        >
                            <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
                        </button>
                        <a
                            href={META_BUSINESS_MANAGER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-primary/15 hover:bg-muted rounded-full border px-3 py-1.5 text-sm font-medium"
                        >
                            Gerenciar
                        </a>
                        <DropdownMenu
                            hideChevron
                            triggerSize="icon"
                            options={[
                                ...(!selectedConnection.isDefault
                                    ? [
                                          {
                                              label: 'Definir como padrão',
                                              Icon: <Star className="h-4 w-4" />,
                                              onClick: () => onSetDefault(selectedConnection.id),
                                          },
                                      ]
                                    : []),
                                {
                                    label: 'Desconectar',
                                    Icon: <Trash2 className="h-4 w-4" />,
                                    onClick: () => setConnectionToDelete(selectedConnection),
                                },
                            ]}
                        >
                            <span className="border-primary/15 hover:bg-muted flex h-9 w-9 items-center justify-center rounded-full border">
                                <MoreVertical className="h-4 w-4" />
                            </span>
                        </DropdownMenu>
                    </div>
                </div>
                <div className="px-4 py-6 sm:px-8">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div>
                            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                Conectado em
                            </p>
                            <p className="text-foreground mt-1 text-sm font-semibold">
                                {formatApiDateLong(selectedConnection.connectedAt)}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                Última sincronização
                            </p>
                            <p className="text-foreground mt-1 text-sm font-semibold">
                                {selectedConnection.lastHealthCheckAt
                                    ? formatRelativeTime(selectedConnection.lastHealthCheckAt)
                                    : 'Nunca'}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                Assinatura
                            </p>
                            <p className="text-foreground mt-1 text-sm font-semibold">
                                {selectedConnection.planCode ?? 'Não disponível'}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                Bot
                            </p>
                            <p
                                className={cn(
                                    'mt-1 text-sm font-semibold',
                                    selectedConnection.botActive
                                        ? 'text-success'
                                        : 'text-muted-foreground',
                                )}
                            >
                                {selectedConnection.botActive === null
                                    ? 'Não disponível'
                                    : selectedConnection.botActive
                                      ? 'Ativo'
                                      : 'Inativo'}
                            </p>
                        </div>
                    </div>

                    <div className="border-primary/10 my-6 border-t" />

                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h4 className="text-foreground font-semibold">Saúde do número</h4>
                            <p className="text-muted-foreground text-xs">
                                Dados retornados pela Meta
                                {selectedConnection.lastHealthCheckAt &&
                                    ` · atualizado ${formatRelativeTime(selectedConnection.lastHealthCheckAt)}`}
                            </p>
                        </div>
                        <a
                            href={META_BUSINESS_MANAGER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-primary/15 hover:bg-muted flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium"
                        >
                            Meta Business Manager
                            <ExternalLink className="h-3 w-3" />
                        </a>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="border-primary/15 rounded-xl border p-4">
                            <p className="text-muted-foreground text-xs font-medium">Qualidade</p>
                            <div className="mt-1.5 flex items-center gap-2">
                                <span
                                    className={cn(
                                        'h-2 w-2 rounded-full',
                                        QUALITY_TONE[selectedConnection.qualityRating].dot,
                                    )}
                                    aria-hidden
                                />
                                <span
                                    className={cn(
                                        'text-lg font-semibold',
                                        QUALITY_TONE[selectedConnection.qualityRating].text,
                                    )}
                                >
                                    {QUALITY_TONE[selectedConnection.qualityRating].label}
                                </span>
                            </div>
                            <QualityTrendBadge trend={selectedConnection.qualityRatingTrend} />
                        </div>
                        <div className="border-primary/15 rounded-xl border p-4">
                            <p className="text-muted-foreground text-xs font-medium">
                                Verificação do negócio
                            </p>
                            <div className="mt-1.5">
                                <VerificationStat
                                    status={selectedConnection.businessVerificationStatus}
                                />
                            </div>
                        </div>
                        <div className="border-primary/15 rounded-xl border p-4">
                            <p className="text-muted-foreground text-xs font-medium">
                                Limite de mensagens
                            </p>
                            <div className="mt-1.5">
                                <MessagingLimitStat
                                    tier={selectedConnection.messagingTier}
                                    trendPct={selectedConnection.messagingUsageTrendPct}
                                />
                            </div>
                        </div>
                    </div>

                    {((selectedConnection.blockers ?? []).length > 0 ||
                        pausedTemplates.length > 0) && (
                        <div className="mt-6">
                            <div className="flex items-center justify-between">
                                <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                                    Warnings da Meta
                                </p>
                                <span className="bg-warning-muted text-warning rounded-full px-2 py-0.5 text-xs font-medium">
                                    {(selectedConnection.blockers ?? []).length +
                                        pausedTemplates.length}{' '}
                                    alerta
                                    {(selectedConnection.blockers ?? []).length +
                                        pausedTemplates.length >
                                    1
                                        ? 's'
                                        : ''}
                                </span>
                            </div>
                            <ul className="mt-2 space-y-2">
                                {pausedTemplates.map(t => (
                                    <li
                                        key={t.id}
                                        className="border-destructive/20 bg-destructive/5 rounded-lg border p-3"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-foreground text-sm font-medium">
                                                Template {t.name}{' '}
                                                {t.status === 'PAUSED' ? 'pausado' : 'desativado'}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    document
                                                        .getElementById('whatsapp-templates-panel')
                                                        ?.scrollIntoView({ behavior: 'smooth' })
                                                }
                                                className="border-primary/15 hover:bg-muted shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium"
                                            >
                                                Editar template
                                            </button>
                                        </div>
                                        <p className="text-muted-foreground mt-1 text-sm">
                                            A Meta {t.status === 'PAUSED' ? 'pausou' : 'desativou'}{' '}
                                            este template. Ajuste o conteúdo e reenvie para
                                            aprovação.
                                        </p>
                                    </li>
                                ))}
                                {(selectedConnection.blockers ?? []).map((blocker, index) => (
                                    <li
                                        key={`${blocker.code}-${index}`}
                                        className={cn(
                                            'rounded-lg border p-3',
                                            blocker.entity === 'BUSINESS' ||
                                                blocker.entity === 'APP'
                                                ? 'border-destructive/20 bg-destructive/5'
                                                : 'border-warning/20 bg-warning-muted/40',
                                        )}
                                    >
                                        <p className="text-foreground text-sm font-medium">
                                            {blocker.message}
                                        </p>
                                        {blocker.solution && (
                                            <p className="text-muted-foreground mt-1 text-sm">
                                                {blocker.solution}
                                            </p>
                                        )}
                                        {blocker.actionUrl && (
                                            <a
                                                href={blocker.actionUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary mt-1 inline-block text-sm underline"
                                            >
                                                Resolver na Meta
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {selectedConnection.displayName && (
                        <div className="mt-6">
                            <p className="text-muted-foreground text-sm font-medium">Nome</p>
                            <p className="text-foreground">{selectedConnection.displayName}</p>
                        </div>
                    )}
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
        <div className="border-primary/15 bg-card flex flex-1 flex-col border shadow-sm">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">
                    Selecione uma conexão ou adicione um número.
                </p>
            </div>
        </div>
    );
}
