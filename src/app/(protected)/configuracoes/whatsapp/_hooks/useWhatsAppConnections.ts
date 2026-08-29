/**
 * Hook para listar, selecionar, adicionar, desconectar e definir padrão de conexões WhatsApp.
 *
 * @module useWhatsAppConnections
 * @author presencia.com.br
 */
'use client';

import {
    createWhatsAppConnectionAction,
    deleteWhatsAppConnectionAction,
    getWhatsAppConnectionsAction,
    refreshWhatsAppConnectionAction,
    setDefaultWhatsAppConnectionAction,
} from '@/actions/whatsapp';
import type { WhatsAppConnectionListItem } from '@/api/whatsapp';
import { handleError, showToast } from '@/lib/errors/handler';
import { WhatsApp as WhatsAppMessages } from '@/lib/errors/messages';
import { useCallback, useEffect, useState } from 'react';
import { DEV_SIMULATION_CODE } from './useMetaEmbeddedSignup';

export type WizardStep = 'method' | 'result';
/** Sucesso no connect vai direto pro painel de detalhe — 'result' só é usado pro caminho de erro. */
export type ResultStatus = 'idle' | 'error';

/** Prefixo dos ids fabricados pelo dev bypass — nunca existem no backend real. */
const DEV_SIMULATED_ID_PREFIX = 'dev-simulated-';

export function useWhatsAppConnections() {
    const [connections, setConnections] = useState<WhatsAppConnectionListItem[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isAddMode, setIsAddMode] = useState(false);
    const [wizardStep, setWizardStep] = useState<WizardStep>('method');
    const [resultStatus, setResultStatus] = useState<ResultStatus>('idle');
    const [resultMessage, setResultMessage] = useState<string>('');
    const [selectedMethod, setSelectedMethod] = useState<'coex' | 'embedded_signup' | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetchConnections = useCallback(async () => {
        try {
            const list = await getWhatsAppConnectionsAction();
            setConnections(list);
            return list;
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.loadError });
            setConnections([]);
            return [];
        }
    }, []);

    // Sem dependência de selectedId de propósito: se dependesse, o efeito de
    // mount abaixo (que depende de loadInitial) refaria o fetch real toda vez
    // que uma conexão fosse selecionada — sobrescrevendo com o backend uma
    // conexão recém-criada (ex.: fabricada pelo dev bypass, nunca persistida).
    const loadInitial = useCallback(async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const list = await getWhatsAppConnectionsAction();
            setConnections(list);
            setSelectedId(prev => {
                if (list.length === 0) return null;
                if (prev) return prev;
                const defaultConn = list.find(c => c.isDefault) ?? list[0];
                return defaultConn.id;
            });
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.loadError });
            setLoadError(WhatsAppMessages.loadError);
            setConnections([]);
            setSelectedId(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadInitial();
    }, [loadInitial]);

    // Ao abrir o detalhe de uma conexão, re-consulta o status fresco na Meta.
    useEffect(() => {
        if (!selectedId || selectedId.startsWith(DEV_SIMULATED_ID_PREFIX)) return;
        let cancelled = false;
        refreshWhatsAppConnectionAction(selectedId)
            .then(updated => {
                if (cancelled) return;
                setConnections(prev => prev.map(c => (c.id === updated.id ? updated : c)));
            })
            .catch(() => {
                // Falha de refresh não degrada a tela: mantém o cache da listagem.
            });
        return () => {
            cancelled = true;
        };
    }, [selectedId]);

    const handleSelect = useCallback((id: string) => {
        setIsAddMode(false);
        setSelectedId(id);
        setWizardStep('method');
        setResultStatus('idle');
    }, []);

    const startAddMode = useCallback(() => {
        setIsAddMode(true);
        setSelectedId(null);
        setWizardStep('method');
        setResultStatus('idle');
        setResultMessage('');
        setSelectedMethod(null);
    }, []);

    const exitAddMode = useCallback(() => {
        setIsAddMode(false);
        setWizardStep('method');
        setResultStatus('idle');
        setSelectedMethod(null);
        if (connections.length > 0) {
            const defaultConn = connections.find(c => c.isDefault) ?? connections[0];
            setSelectedId(defaultConn.id);
        } else setSelectedId(null);
    }, [connections]);

    const setWizardStepNext = useCallback((step: WizardStep) => {
        setWizardStep(step);
    }, []);

    const handleSetDefault = useCallback(
        async (id: string) => {
            try {
                await setDefaultWhatsAppConnectionAction(id);
                showToast({
                    title: 'Sucesso',
                    message: 'Definido como padrão.',
                    variant: 'success',
                });
                await fetchConnections();
            } catch (err) {
                handleError(err, { toast: true, message: WhatsAppMessages.setDefaultError });
            }
        },
        [fetchConnections],
    );

    const handleDelete = useCallback(
        async (id: string) => {
            try {
                await deleteWhatsAppConnectionAction(id);
                showToast({
                    title: 'Sucesso',
                    message: 'Conexão desconectada.',
                    variant: 'success',
                });
                const list = await fetchConnections();
                if (selectedId === id) {
                    const next = list.find(c => c.isDefault) ?? list[0];
                    setSelectedId(next?.id ?? null);
                }
            } catch (err) {
                handleError(err, { toast: true, message: WhatsAppMessages.disconnectError });
            }
        },
        [fetchConnections, selectedId],
    );

    const refreshSelected = useCallback(async () => {
        if (!selectedId || selectedId.startsWith(DEV_SIMULATED_ID_PREFIX)) return;
        setRefreshing(true);
        try {
            const updated = await refreshWhatsAppConnectionAction(selectedId);
            setConnections(prev => prev.map(c => (c.id === updated.id ? updated : c)));
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.loadError });
        } finally {
            setRefreshing(false);
        }
    }, [selectedId]);

    const handleEmbeddedSignupSuccess = useCallback(
        async (payload: {
            code: string;
            waba_id: string;
            phone_number_id: string;
            connection_type?: 'coex' | 'embedded_signup';
        }) => {
            // Dev bypass: esse "code" nunca existiu de verdade na Meta, então não
            // adianta chamar o backend real (ele tentaria trocar o code e falharia
            // com "Falha ao autenticar com Meta"). Fabrica a conexão só no estado
            // local, pra exercitar a UI sem depender do backend/Meta.
            if (payload.code === DEV_SIMULATION_CODE) {
                const uniqueSuffix = Date.now().toString().slice(-4);
                const fake: WhatsAppConnectionListItem = {
                    id: `${DEV_SIMULATED_ID_PREFIX}${Date.now()}`,
                    // Numérico de propósito: o DTO de criação de template exige waba_id
                    // numérico (formato real de WABA da Meta), mesmo no sandbox.
                    wabaId: `999${Date.now()}`,
                    connectionType: payload.connection_type ?? 'embedded_signup',
                    detectedMode: 'unknown',
                    phoneNumberMasked: '+55 11 9****-0000 (simulado)',
                    displayName: `Conexão simulada (dev) #${uniqueSuffix}`,
                    isDefault: connections.length === 0,
                    status: 'connected',
                    canReceive: true,
                    canSendBusinessInitiated: true,
                    blockers: [],
                    lastHealthCheckAt: new Date().toISOString(),
                    qualityRating: 'high',
                    businessVerificationStatus: 'verified',
                    messagingTier: { current: 1_000, next: 10_000, usedToday: 47 },
                    connectedAt: new Date().toISOString(),
                    planCode: 'pro',
                    botActive: true,
                    qualityRatingTrend: 'down',
                    messagingUsageTrendPct: 18,
                };
                setConnections(prev => [...prev, fake]);
                setIsAddMode(false);
                setWizardStep('method');
                setSelectedId(fake.id);
                return;
            }
            try {
                const created = await createWhatsAppConnectionAction(payload);
                showToast({
                    title: 'Sucesso',
                    message: WhatsAppMessages.connectSuccess,
                    variant: 'success',
                });
                await fetchConnections();
                // Sucesso vai direto pro painel de detalhe da conexão recém-criada —
                // a tela de confirmação intermediária ("Pronto, número conectado")
                // só existe hoje pro caminho de erro (com botão de tentar de novo).
                setIsAddMode(false);
                setWizardStep('method');
                setSelectedId(created.id);
            } catch (err) {
                handleError(err, { toast: true, message: WhatsAppMessages.connectError });
                setResultStatus('error');
                setResultMessage(WhatsAppMessages.connectError);
                setWizardStep('result');
            }
        },
        [fetchConnections, connections.length],
    );

    const handleEvolutionConnected = useCallback(
        async (connectionId: string) => {
            await fetchConnections();
            setIsAddMode(false);
            setWizardStep('method');
            setSelectedId(connectionId);
        },
        [fetchConnections],
    );

    const selectedConnection = selectedId
        ? (connections.find(c => c.id === selectedId) ?? null)
        : null;

    return {
        connections,
        selectedId,
        selectedConnection,
        loading,
        loadError,
        loadInitial,
        isAddMode,
        wizardStep,
        resultStatus,
        resultMessage,
        setWizardStep: setWizardStepNext,
        setResultStatus,
        setResultMessage,
        handleSelect,
        startAddMode,
        exitAddMode,
        handleSetDefault,
        handleDelete,
        handleEmbeddedSignupSuccess,
        handleEvolutionConnected,
        fetchConnections,
        selectedMethod,
        setSelectedMethod,
        refreshing,
        refreshSelected,
    };
}
