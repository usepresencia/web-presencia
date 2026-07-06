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

export type WizardStep = 'method' | 'connect' | 'result';
export type ResultStatus = 'idle' | 'success' | 'error';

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

    const loadInitial = useCallback(async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const list = await getWhatsAppConnectionsAction();
            setConnections(list);
            if (list.length > 0 && !selectedId) {
                const defaultConn = list.find(c => c.isDefault) ?? list[0];
                setSelectedId(defaultConn.id);
            }
            if (list.length === 0) setSelectedId(null);
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.loadError });
            setLoadError(WhatsAppMessages.loadError);
            setConnections([]);
            setSelectedId(null);
        } finally {
            setLoading(false);
        }
    }, [selectedId]);

    useEffect(() => {
        loadInitial();
    }, [loadInitial]);

    // Ao abrir o detalhe de uma conexão, re-consulta o status fresco na Meta.
    useEffect(() => {
        if (!selectedId) return;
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

    const handleEmbeddedSignupSuccess = useCallback(
        async (payload: {
            code: string;
            waba_id: string;
            phone_number_id: string;
            connection_type?: 'coex' | 'embedded_signup';
        }) => {
            try {
                await createWhatsAppConnectionAction(payload);
                showToast({
                    title: 'Sucesso',
                    message: WhatsAppMessages.connectSuccess,
                    variant: 'success',
                });
                setResultStatus('success');
                setResultMessage(WhatsAppMessages.connectSuccess);
                setWizardStep('result');
                await fetchConnections();
            } catch (err) {
                handleError(err, { toast: true, message: WhatsAppMessages.connectError });
                setResultStatus('error');
                setResultMessage(WhatsAppMessages.connectError);
                setWizardStep('result');
            }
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
        fetchConnections,
        selectedMethod,
        setSelectedMethod,
    };
}
