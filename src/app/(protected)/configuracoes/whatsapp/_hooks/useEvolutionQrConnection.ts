/**
 * Gerencia o ciclo de vida da conexão via Evolution API (QR Code): inicia a
 * instância, mantém o QR em tela, expira em ~60s e faz polling curto (~2s) até
 * detectar `status: connected` na lista de conexões — mesmo padrão de nudge
 * por timer já usado no dashboard-stream, aplicado localmente ao wizard em vez
 * de um evento SSE global (a espera do pareamento só existe enquanto esta tela
 * está aberta).
 *
 * @module useEvolutionQrConnection
 * @author presencia.com.br
 */
'use client';

import {
    getWhatsAppConnectionsAction,
    regenerateEvolutionQrCodeAction,
    startEvolutionConnectionAction,
} from '@/actions/whatsapp';
import { handleError } from '@/lib/errors/handler';
import { WhatsApp as WhatsAppMessages } from '@/lib/errors/messages';
import { useCallback, useEffect, useRef, useState } from 'react';

const POLL_INTERVAL_MS = 2000;
const QR_EXPIRY_MS = 60_000;

export function useEvolutionQrConnection(onConnected: (connectionId: string) => void) {
    const [connectionId, setConnectionId] = useState<string | null>(null);
    const [qrCodeBase64, setQrCodeBase64] = useState<string | null>(null);
    const [starting, setStarting] = useState(false);
    const [expired, setExpired] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const onConnectedRef = useRef(onConnected);
    onConnectedRef.current = onConnected;

    const start = useCallback(async () => {
        setStarting(true);
        setError(null);
        setExpired(false);
        try {
            const result = await startEvolutionConnectionAction();
            setConnectionId(result.connectionId);
            setQrCodeBase64(result.qrCodeBase64);
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.connectError });
            setError(WhatsAppMessages.connectError);
        } finally {
            setStarting(false);
        }
    }, []);

    const regenerate = useCallback(async () => {
        if (!connectionId) return;
        setStarting(true);
        try {
            const result = await regenerateEvolutionQrCodeAction(connectionId);
            setQrCodeBase64(result.qrCodeBase64);
            setExpired(false);
        } catch (err) {
            handleError(err, { toast: true, message: WhatsAppMessages.connectError });
        } finally {
            setStarting(false);
        }
    }, [connectionId]);

    const reset = useCallback(() => {
        setConnectionId(null);
        setQrCodeBase64(null);
        setExpired(false);
        setError(null);
    }, []);

    // Chaveado por qrCodeBase64 (não por connectionId): a Evolution mantém a
    // mesma instância entre um QR e o seguinte, então regenerate() troca a
    // imagem sem trocar connectionId — se o timer dependesse só de
    // connectionId, o QR regenerado nunca expiraria de novo na tela.
    useEffect(() => {
        if (!qrCodeBase64) return;
        const expiryTimer = setTimeout(() => setExpired(true), QR_EXPIRY_MS);
        return () => clearTimeout(expiryTimer);
    }, [qrCodeBase64]);

    useEffect(() => {
        if (!connectionId) return;
        let cancelled = false;

        const pollTimer = setInterval(async () => {
            try {
                const list = await getWhatsAppConnectionsAction();
                if (cancelled) return;
                const conn = list.find(c => c.id === connectionId);
                if (conn?.status === 'connected') {
                    clearInterval(pollTimer);
                    onConnectedRef.current(connectionId);
                }
            } catch {
                // Falha pontual de rede não derruba o polling: a próxima
                // tentativa em POLL_INTERVAL_MS tenta de novo.
            }
        }, POLL_INTERVAL_MS);

        return () => {
            cancelled = true;
            clearInterval(pollTimer);
        };
    }, [connectionId]);

    return { qrCodeBase64, starting, expired, error, start, regenerate, reset };
}
