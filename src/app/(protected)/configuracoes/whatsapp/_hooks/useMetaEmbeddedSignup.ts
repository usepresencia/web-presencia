/**
 * Carrega o SDK da Meta e dispara o Embedded Signup diretamente (sem tela
 * intermediária de "autenticação" — igual ao fluxo do ouvidoria-municipal:
 * escolheu o método, clicou Continuar, já abre o popup da Meta).
 *
 * @module useMetaEmbeddedSignup
 * @author presencia.com.br
 */
'use client';

import { getMetaAppId, getMetaConfigId } from '@/lib/config/env.client';
import { WhatsApp as WhatsAppMessages } from '@/lib/errors/messages';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Sentinela do payload simulado (dev bypass) — useWhatsAppConnections usa esse
 * mesmo valor pra reconhecer que não deve chamar o backend real (que tentaria
 * validar esse "code" com a Meta de verdade e sempre falharia).
 */
export const DEV_SIMULATION_CODE = 'dev-simulation-code';

export interface EmbeddedSignupSuccessPayload {
    code: string;
    waba_id: string;
    phone_number_id: string;
    connection_type?: 'coex' | 'embedded_signup';
}

const META_APP_ID = getMetaAppId();
const META_CONFIG_ID = getMetaConfigId();
const FB_SDK_VERSION = 'v25.0';

const hasAppId = !!META_APP_ID && META_APP_ID !== 'your_app_id_here';
const hasConfigId = !!META_CONFIG_ID;

// Fora de produção, nunca chama o SDK real da Meta (nem carrega o script) —
// mesmo que META_APP_ID/CONFIG_ID estejam preenchidos no .env.local (podem
// apontar pro app real). Sempre simula, pra testar o fluxo local sem depender
// de login de verdade na Meta.
const isDevBypass = process.env.NODE_ENV !== 'production';

export function useMetaEmbeddedSignup(
    onSuccess: (payload: EmbeddedSignupSuccessPayload) => Promise<void>,
) {
    const [sdkReady, setSdkReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const onSuccessRef = useRef(onSuccess);
    useEffect(() => {
        onSuccessRef.current = onSuccess;
    }, [onSuccess]);

    useEffect(() => {
        if (isDevBypass || !hasAppId || typeof window === 'undefined') return;
        if ((window as unknown as { FB?: unknown }).FB) {
            setSdkReady(true);
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://connect.facebook.net/pt_BR/sdk.js';
        script.async = true;
        script.defer = true;
        (window as unknown as { fbAsyncInit?: () => void }).fbAsyncInit = function () {
            (window as unknown as { FB?: { init: (p: object) => void } }).FB?.init({
                appId: META_APP_ID,
                cookie: true,
                xfbml: true,
                version: FB_SDK_VERSION,
            });
            setSdkReady(true);
        };
        document.body.appendChild(script);
        return () => {
            delete (window as unknown as { fbAsyncInit?: () => void }).fbAsyncInit;
        };
    }, []);

    const simulate = useCallback((connectionType: 'coex' | 'embedded_signup') => {
        setLoading(true);
        setError(null);
        onSuccessRef
            .current({
                code: DEV_SIMULATION_CODE,
                waba_id: 'dev-waba-id',
                phone_number_id: 'dev-phone-number-id',
                connection_type: connectionType,
            })
            .catch(err => {
                setError(err instanceof Error ? err.message : WhatsAppMessages.saveConnectionError);
            })
            .finally(() => setLoading(false));
    }, []);

    const launch = useCallback(
        (connectionType: 'coex' | 'embedded_signup') => {
            setError(null);

            // Fora de produção, ou sem App ID/Config ID configurado: simula em vez
            // de chamar o SDK real da Meta.
            if (isDevBypass || !hasAppId || !hasConfigId) {
                simulate(connectionType);
                return;
            }

            if (!sdkReady) {
                setError('Carregando SDK da Meta, tente novamente em instantes.');
                return;
            }

            setLoading(true);

            const FB = (
                window as unknown as {
                    FB?: {
                        login: (
                            cb: (r: { authResponse?: { code?: string } }) => void,
                            opts: object,
                        ) => void;
                    };
                }
            ).FB;

            if (!FB) {
                setError(WhatsAppMessages.sdkNotLoaded);
                setLoading(false);
                return;
            }

            // waba_id e phone_number_id chegam via evento de mensagem (não pelo authResponse)
            let sessionWabaId: string | null = null;
            let sessionPhoneNumberId: string | null = null;

            const sessionInfoListener = (event: MessageEvent) => {
                if (
                    event.origin !== 'https://www.facebook.com' &&
                    event.origin !== 'https://web.facebook.com'
                ) {
                    return;
                }
                try {
                    const data = JSON.parse(event.data as string) as {
                        type?: string;
                        event?: string;
                        data?: { waba_id?: string; phone_number_id?: string };
                    };
                    if (data.type === 'WA_EMBEDDED_SIGNUP') {
                        if (data.event === 'FINISH' || data.event === 'FINISH_ONLY_WABA') {
                            sessionWabaId = data.data?.waba_id ?? null;
                            sessionPhoneNumberId = data.data?.phone_number_id ?? null;
                        }
                    }
                } catch {
                    // mensagem não-JSON do SDK, ignorar
                }
            };

            window.addEventListener('message', sessionInfoListener);

            // Segurança: se o popup for bloqueado pelo navegador ou o SDK da Meta
            // nunca invocar o callback de FB.login, o loading ficaria travado
            // indefinidamente. Cancelado assim que o callback disparar normalmente.
            const callbackTimeoutId = setTimeout(() => {
                window.removeEventListener('message', sessionInfoListener);
                setLoading(false);
                setError(WhatsAppMessages.signupTimeout);
            }, 60_000);

            FB.login(
                response => {
                    clearTimeout(callbackTimeoutId);
                    window.removeEventListener('message', sessionInfoListener);
                    setLoading(false);

                    const code = response.authResponse?.code;
                    if (!code) return;

                    if (!sessionWabaId || !sessionPhoneNumberId) {
                        setError(WhatsAppMessages.saveConnectionError);
                        return;
                    }

                    onSuccessRef
                        .current({
                            code,
                            waba_id: sessionWabaId,
                            phone_number_id: sessionPhoneNumberId,
                            connection_type: connectionType,
                        })
                        .catch(() => setError(WhatsAppMessages.saveConnectionError));
                },
                {
                    config_id: META_CONFIG_ID,
                    response_type: 'code',
                    override_default_response_type: true,
                    extras: {
                        sessionInfoVersion: '3',
                    },
                },
            );
        },
        [sdkReady, simulate],
    );

    return { launch, loading, error, clearError: () => setError(null) };
}
