/**
 * Step de integração: container para o Embedded Signup da Meta (ou fallback para desenvolvimento).
 *
 * @module WhatsAppEmbeddedSignupStep
 * @author presencia.com.br
 */
'use client';

import { getMetaAppId, getMetaConfigId } from '@/lib/config/env.client';
import { normalizeErrorMessage } from '@/lib/errors/handler';
import { WhatsApp as WhatsAppMessages } from '@/lib/errors/messages';
import { Button } from '@/lib/ui/button';
import { useCallback, useEffect, useRef, useState } from 'react';

interface WhatsAppEmbeddedSignupStepProps {
    connectionType: 'coex' | 'embedded_signup';
    onSuccess: (payload: {
        code: string;
        waba_id: string;
        phone_number_id: string;
        connection_type?: 'coex' | 'embedded_signup';
    }) => Promise<void>;
    onBack: () => void;
    onResult?: () => void;
}

const META_APP_ID = getMetaAppId();
const META_CONFIG_ID = getMetaConfigId();

const FB_SDK_VERSION = 'v25.0';

export function WhatsAppEmbeddedSignupStep({
    connectionType,
    onSuccess,
    onBack,
}: WhatsAppEmbeddedSignupStepProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [sdkReady, setSdkReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!META_APP_ID || typeof window === 'undefined') {
            setSdkReady(false);
            return;
        }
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

    const handleSimulateSuccess = useCallback(() => {
        setLoading(true);
        setError(null);
        onSuccess({
            code: 'dev-simulation-code',
            waba_id: 'dev-waba-id',
            phone_number_id: 'dev-phone-number-id',
            connection_type: connectionType,
        })
            .then(() => {})
            .catch(err => {
                setError(normalizeErrorMessage(err));
            })
            .finally(() => setLoading(false));
    }, [connectionType, onSuccess]);

    const handleLaunchSignup = useCallback(() => {
        setLoading(true);
        setError(null);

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

                onSuccess({
                    code,
                    waba_id: sessionWabaId,
                    phone_number_id: sessionPhoneNumberId,
                    connection_type: connectionType,
                }).catch(() => setError(WhatsAppMessages.saveConnectionError));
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
    }, [connectionType, onSuccess]);

    const hasAppId = !!META_APP_ID && META_APP_ID !== 'your_app_id_here';
    const hasConfigId = !!META_CONFIG_ID;

    return (
        <div className="space-y-6">
            <div
                ref={containerRef}
                id="whatsapp-embedded-signup-container"
                className="border-border-light bg-muted/20 min-h-70 rounded-lg border p-6"
            >
                {loading && (
                    <div className="flex flex-col items-center justify-center gap-2 py-8">
                        <p className="text-foreground text-sm font-medium">Conectando…</p>
                        <p className="text-muted-foreground text-xs">
                            Aguardando confirmação da Meta.
                        </p>
                    </div>
                )}
                {!loading && error && (
                    <div className="border-destructive/30 bg-destructive/5 rounded-lg border p-4">
                        <p className="text-destructive text-sm">{error}</p>
                    </div>
                )}
                {!loading && !error && hasAppId && hasConfigId && sdkReady && (
                    <div className="flex flex-col items-center gap-4">
                        <p className="text-muted-foreground text-sm">
                            Clique para abrir o fluxo de conexão da Meta (login e seleção do
                            número).
                        </p>
                        <Button
                            type="button"
                            onClick={handleLaunchSignup}
                            className="bg-primary-gradient text-primary-foreground hover:opacity-90"
                        >
                            Abrir fluxo da Meta
                        </Button>
                    </div>
                )}
                {!loading && !error && (!hasAppId || !hasConfigId || !sdkReady) && (
                    <div className="space-y-4">
                        <p className="text-muted-foreground text-sm">
                            {!hasAppId || !hasConfigId
                                ? WhatsAppMessages.sdkNotLoaded
                                : 'Carregando SDK da Meta…'}
                        </p>
                        {(!hasAppId || !hasConfigId) && (
                            <Button type="button" variant="outline" onClick={handleSimulateSuccess}>
                                Simular conexão (dev)
                            </Button>
                        )}
                    </div>
                )}
            </div>

            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onBack}>
                    Voltar
                </Button>
            </div>
        </div>
    );
}
