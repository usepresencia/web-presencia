/**
 * Painel de detalhe: estado vazio, wizard (escolha do método → integração → resultado) ou detalhe da conexão.
 *
 * @module WhatsAppDetailPanel
 * @author agendaflow.com.br
 */
'use client';

import type { WhatsAppConnectionListItem } from '@/lib/api-client';
import { Button } from '@/lib/ui/button';
import type { ResultStatus, WizardStep } from '../_hooks/useWhatsAppConnections';
import { Check, Smartphone } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppMethodChoice } from './WhatsAppMethodChoice';
import { WhatsAppEmbeddedSignupStep } from './WhatsAppEmbeddedSignupStep';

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
    onEmbeddedSignupSuccess: (payload: {
        code: string;
        waba_id: string;
        phone_number_id: string;
        connection_type?: 'coex' | 'embedded_signup';
    }) => Promise<void>;
    selectedMethod: 'coex' | 'embedded_signup' | null;
    onSelectMethod: (method: 'coex' | 'embedded_signup') => void;
}

function connectionTypeLabel(type: string): string {
    return type === 'coex' ? 'CoEx' : 'Exclusivo';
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
    isAddMode,
    wizardStep,
    resultStatus,
    resultMessage,
    selectedConnection,
    onStartAdd,
    onWizardStep,
    onExitAddMode,
    onEmbeddedSignupSuccess,
    selectedMethod,
    onSelectMethod,
}: WhatsAppDetailPanelProps) {
    if (connections.length === 0 && !isAddMode) {
        return (
            <div className="flex min-h-0 flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-success-muted">
                        <WhatsAppIcon className="h-8 w-8 text-success" />
                    </div>
                    <p className="text-center text-muted-foreground">
                        Conecte seu primeiro número WhatsApp para o Presencia começar a trabalhar.
                    </p>
                    <p className="text-center text-sm text-muted-foreground">
                        Escolha entre usar o mesmo número do WhatsApp Business ou com um
                        número exclusivo para o Presencia.
                    </p>
                    <Button
                        type="button"
                        onClick={onStartAdd}
                        className="rounded-lg bg-primary-gradient px-6 py-2.5 text-white shadow-sm hover:opacity-90"
                    >
                        Conectar seu primeiro número WhatsApp
                    </Button>
                </div>
            </div>
        );
    }

    if (isAddMode) {
        if (wizardStep === 'method') {
            return (
                <div className="flex flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                    <div className="px-4 pt-4 pb-0 sm:px-6">
                        <h3 className="text-lg font-semibold text-foreground">
                            Como deseja conectar?
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Escolha o tipo de conexão com o
                            WhatsApp.
                        </p>
                        <div className="h-px mt-4 w-[60%] bg-primary/30" aria-hidden />
                    </div>
                    <div className="flex-1 px-4 py-6 sm:px-8">
                        <WhatsAppMethodChoice
                            selectedMethod={selectedMethod}
                            onSelectMethod={onSelectMethod}
                            onNext={() => onWizardStep('connect')}
                            onCancel={onExitAddMode}
                        />
                    </div>
                </div>
            );
        }

        if (wizardStep === 'connect') {
            return (
                <div className="flex flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                    <div className="px-4 pt-4 pb-0 sm:px-6">
                        <h3 className="text-lg font-semibold text-foreground">
                            Conecte com o WhatsApp
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Você será redirecionado para a Meta para fazer login
                            e escolher o número. Não compartilhamos sua senha.
                        </p>
                        <div className="h-px mt-4 w-[60%] bg-primary/30" aria-hidden />
                    </div>
                    <div className="flex-1 px-4 py-6 sm:px-8">
                        <WhatsAppEmbeddedSignupStep
                            connectionType={selectedMethod ?? 'embedded_signup'}
                            onSuccess={onEmbeddedSignupSuccess}
                            onBack={() => onWizardStep('method')}
                        />
                    </div>
                </div>
            );
        }

        if (wizardStep === 'result') {
            const isSuccess = resultStatus === 'success';
            return (
                <div className="flex flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                        {isSuccess ? (
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-muted">
                                <Check className="h-8 w-8 text-success" />
                            </div>
                        ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                                <Smartphone className="h-8 w-8 text-destructive" />
                            </div>
                        )}
                        <h3 className="text-lg font-semibold text-foreground">
                            {isSuccess ? 'Pronto, número conectado' : 'Não foi possível conectar'}
                        </h3>
                        <p className="text-center text-sm text-muted-foreground">
                            {resultMessage || (isSuccess ? 'O número está disponível no Presencia.' : 'Verifique se o número está elegível para a API e tente novamente.')}
                        </p>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onExitAddMode}
                            >
                                {isSuccess ? 'Voltar às conexões' : 'Cancelar'}
                            </Button>
                            {!isSuccess && (
                                <Button
                                    type="button"
                                    onClick={() => onWizardStep('method')}
                                    className="bg-primary-gradient text-white hover:opacity-90"
                                >
                                    Tentar novamente
                                </Button>
                            )}
                            {isSuccess && (
                                <Button
                                    type="button"
                                    onClick={onStartAdd}
                                    className="bg-primary-gradient text-white hover:opacity-90"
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
            <div className="flex flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
                <div className="px-4 pt-4 pb-0 sm:px-6">
                    <h3 className="text-lg font-semibold text-foreground">
                        Detalhes da conexão
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Informações desta conexão.
                    </p>
                    <div className="h-px mt-4 w-[60%] bg-primary/30" aria-hidden />
                </div>
                <div className="px-4 py-6 sm:px-8">
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Número</p>
                            <p className="text-foreground">{selectedConnection.phoneNumberMasked}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Tipo</p>
                            <p className="text-foreground">
                                {connectionTypeLabel(selectedConnection.connectionType)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <p className="text-foreground">
                                {statusLabel(selectedConnection.status)}
                            </p>
                        </div>
                        {selectedConnection.displayName && (
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nome</p>
                                <p className="text-foreground">{selectedConnection.displayName}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col border border-l-0 border-primary/15 bg-card shadow-sm">
            <div className="flex flex-1 items-center justify-center p-8">
                <p className="text-muted-foreground">
                    Selecione uma conexão ou adicione um número.
                </p>
            </div>
        </div>
    );
}
