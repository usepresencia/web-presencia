/**
 * Painel de detalhe: estado vazio, wizard (escolha do método → integração → resultado) ou detalhe da conexão.
 *
 * @module WhatsAppDetailPanel
 * @author presencia.com.br
 */
'use client';

import type {
    WhatsAppConnectionListItem,
    WhatsAppMessagingTier,
    WhatsAppQualityRating,
} from '@/api/whatsapp';
import { cn } from '@/lib/ui/_utils/cn';
import { Button } from '@/lib/ui/button';
import { VerifiedBadge } from '@/lib/ui/verified-badge';
import { ArrowRight, Check, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ResultStatus, WizardStep } from '../_hooks/useWhatsAppConnections';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppMethodChoice } from './WhatsAppMethodChoice';
import { WhatsAppQrCodeMock } from './WhatsAppQrCodeMock';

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

function VerificationStat({ status }: { status: string | null }) {
    if (status === 'verified') {
        return <VerifiedBadge label="Negócio verificado" size="sm" />;
    }
    return <span className="text-muted-foreground text-sm">Não verificado</span>;
}

function MessagingLimitStat({ tier }: { tier: WhatsAppMessagingTier | null }) {
    if (!tier) {
        return <p className="text-muted-foreground text-sm">Ainda não disponível</p>;
    }
    if (tier.current === null) {
        return (
            <div>
                <p className="text-foreground text-sm font-medium">Ilimitado</p>
                <p className="text-muted-foreground text-xs">
                    {tier.usedToday.toLocaleString('pt-BR')} conversas hoje
                </p>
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
    isAddMode: boolean;
    wizardStep: WizardStep;
    resultStatus: ResultStatus;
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

function detectedModeLabel(mode: string): string {
    const map: Record<string, string> = {
        coexistence: 'Coexistência (mesmo número do app WhatsApp Business)',
        cloud_api: 'Exclusivo Cloud API',
        unknown: 'Ainda não identificado',
    };
    return map[mode] ?? mode;
}

export function WhatsAppDetailPanel({
    connections,
    isAddMode,
    wizardStep,
    resultStatus,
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
}: WhatsAppDetailPanelProps) {
    const [showQrMock, setShowQrMock] = useState(false);

    // Wizard reinicia (startAddMode/exitAddMode) sempre zerando selectedMethod —
    // usa esse sinal pra também sair da tela de QR Code, senão reabrir o fluxo
    // pode cair direto nela por causa de estado antigo.
    useEffect(() => {
        if (selectedMethod === null) setShowQrMock(false);
    }, [selectedMethod]);

    if (connections.length === 0 && !isAddMode) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border border-l-0 shadow-sm">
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
                <div className="border-primary/15 bg-card flex flex-1 flex-col border border-l-0 shadow-sm">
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
            const isSuccess = resultStatus === 'success';
            return (
                <div className="border-primary/15 bg-card flex flex-1 flex-col border border-l-0 shadow-sm">
                    <WizardStepper current={2} />
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                        {isSuccess ? (
                            <div className="bg-success-muted flex h-14 w-14 items-center justify-center rounded-full">
                                <Check className="text-success h-8 w-8" />
                            </div>
                        ) : (
                            <div className="bg-destructive/10 flex h-14 w-14 items-center justify-center rounded-full">
                                <Smartphone className="text-destructive h-8 w-8" />
                            </div>
                        )}
                        <h3 className="text-foreground text-lg font-semibold">
                            {isSuccess ? 'Pronto, número conectado' : 'Não foi possível conectar'}
                        </h3>
                        <p className="text-muted-foreground text-center text-sm">
                            {resultMessage ||
                                (isSuccess
                                    ? 'O número está disponível no Presencia.'
                                    : 'Verifique se o número está elegível para a API e tente novamente.')}
                        </p>
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" onClick={onExitAddMode}>
                                {isSuccess ? 'Voltar às conexões' : 'Cancelar'}
                            </Button>
                            {!isSuccess && (
                                <Button
                                    type="button"
                                    onClick={() => onWizardStep('method')}
                                    className="bg-primary-gradient text-primary-foreground hover:opacity-90"
                                >
                                    Tentar novamente
                                </Button>
                            )}
                            {isSuccess && (
                                <Button
                                    type="button"
                                    onClick={onStartAdd}
                                    className="bg-primary-gradient text-primary-foreground hover:opacity-90"
                                >
                                    Adicionar outro número
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            );
        }
    }

    if (selectedConnection) {
        return (
            <div className="border-primary/15 bg-card flex flex-1 flex-col border border-l-0 shadow-sm">
                <div className="px-4 pt-4 pb-0 sm:px-6">
                    <h3 className="text-foreground text-lg font-semibold">Detalhes da conexão</h3>
                    <p className="text-muted-foreground mt-1 text-sm">Informações desta conexão.</p>
                    <div
                        className="from-primary/30 mt-4 h-px w-[60%] bg-linear-to-r to-transparent"
                        aria-hidden
                    />
                </div>
                <div className="px-4 py-6 sm:px-8">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                                        'text-sm font-medium',
                                        QUALITY_TONE[selectedConnection.qualityRating].text,
                                    )}
                                >
                                    {QUALITY_TONE[selectedConnection.qualityRating].label}
                                </span>
                            </div>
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
                                <MessagingLimitStat tier={selectedConnection.messagingTier} />
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 space-y-4">
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Número</p>
                            <p className="text-foreground">
                                {selectedConnection.phoneNumberMasked}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Tipo</p>
                            <p className="text-foreground">
                                {connectionTypeLabel(selectedConnection.connectionType)}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">
                                Modo detectado
                            </p>
                            <p className="text-foreground">
                                {detectedModeLabel(selectedConnection.detectedMode)}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Capacidades</p>
                            <p className="text-foreground">
                                {selectedConnection.canReceive
                                    ? 'Recebe mensagens e responde na janela de 24h.'
                                    : 'Ainda não recebe mensagens.'}
                            </p>
                            <p className="text-foreground">
                                {selectedConnection.canSendBusinessInitiated
                                    ? 'Envio de templates liberado.'
                                    : 'Envio de templates bloqueado até resolver as pendências na Meta.'}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-sm font-medium">Status</p>
                            <p className="text-foreground">
                                {statusLabel(selectedConnection.status)}
                            </p>
                        </div>
                        {selectedConnection.displayName && (
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">Nome</p>
                                <p className="text-foreground">{selectedConnection.displayName}</p>
                            </div>
                        )}
                        {(selectedConnection.blockers ?? []).length > 0 && (
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Pendências na Meta
                                </p>
                                <ul className="mt-2 space-y-3">
                                    {(selectedConnection.blockers ?? []).map((blocker, index) => (
                                        <li
                                            key={`${blocker.code}-${index}`}
                                            className="border-primary/15 rounded-lg border p-3"
                                        >
                                            <p className="text-foreground text-sm">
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
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex flex-1 flex-col border border-l-0 shadow-sm">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">
                    Selecione uma conexão ou adicione um número.
                </p>
            </div>
        </div>
    );
}
