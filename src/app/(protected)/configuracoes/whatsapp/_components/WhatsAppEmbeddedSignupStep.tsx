/**
 * Step de integração: container para o Embedded Signup da Meta (ou fallback para desenvolvimento).
 *
 * @module WhatsAppEmbeddedSignupStep
 * @author agendaflow.com.br
 */
'use client';

import { getMetaAppId, getMetaConfigId } from '@/lib/env';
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

export function WhatsAppEmbeddedSignupStep({
    connectionType,
    onSuccess,
    onBack,
}: WhatsAppEmbeddedSignupStepProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const sessionInfoRef = useRef<{ waba_id?: string; phone_number_id?: string }>({});
    const [sdkReady, setSdkReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (
                event.origin !== 'https://www.facebook.com' &&
                event.origin !== 'https://web.facebook.com'
            ) {
                return;
            }
            try {
                const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
                if (data?.type === 'WA_EMBEDDED_SIGNUP' && data?.event === 'FINISH') {
                    const { waba_id, phone_number_id } = data.data || {};
                    sessionInfoRef.current = { waba_id, phone_number_id };
                }
            } catch (err) {
                // Ignore parse errors
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    useEffect(() => {
        if (!META_APP_ID || typeof window === 'undefined') {
            setSdkReady(false);
            return;
        }
        if ((window as unknown as { FB?: unknown }).FB) {
            setSdkReady(true);
            return;
        }
        const id = 'facebook-jssdk';

        (window as unknown as { fbAsyncInit?: () => void }).fbAsyncInit = function () {
            (window as unknown as { FB?: { init: (p: object) => void } }).FB?.init({
                appId: META_APP_ID,
                autoLogAppEvents: true,
                xfbml: true,
                version: 'v25.0',
            });
            setSdkReady(true);
        };

        (function (d, s) {
            let js;
            const fjs = d.getElementsByTagName(s)[0];
            if (d.getElementById(id)) return;
            js = d.createElement(s) as HTMLScriptElement;
            js.id = id;
            js.src = 'https://connect.facebook.net/pt_BR/sdk.js';
            if (fjs && fjs.parentNode) {
                fjs.parentNode.insertBefore(js, fjs);
            } else {
                d.body.appendChild(js);
            }
        })(document, 'script');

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
                        opts: {
                            config_id?: string;
                            response_type?: string;
                            override_default_response_type?: boolean;
                            extras?: object;
                        },
                    ) => void;
                };
            }
        ).FB;
        if (!FB) {
            setError(WhatsAppMessages.sdkNotLoaded);
            setLoading(false);
            return;
        }

        if (!META_CONFIG_ID) {
            setError(
                'Configuração ausente: META_CONFIG_ID não definido nas variáveis de ambiente.',
            );
            setLoading(false);
            return;
        }

        FB.login(
            response => {
                setLoading(false);
                if (response.authResponse?.code) {
                    const code = response.authResponse.code;
                    const { waba_id, phone_number_id } = sessionInfoRef.current;

                    if (code && waba_id && phone_number_id) {
                        onSuccess({
                            code,
                            waba_id,
                            phone_number_id,
                            connection_type: connectionType,
                        }).catch(() => setError(WhatsAppMessages.saveConnectionError));
                    } else {
                        setError(
                            'Dados de sessão incompletos (waba_id ou phone_number_id ausentes).',
                        );
                    }
                } else {
                    // Usuário cancelou ou falhou
                    setError('Autenticação não concluída ou cancelada pelo usuário.');
                }
            },
            {
                config_id: META_CONFIG_ID,
                response_type: 'code',
                override_default_response_type: true,
                extras: {
                    version: 'v4',
                    featureType: 'whatsapp_business_app_onboarding',
                    features: [{ name: 'app_only_install' }],
                },
            },
        );
    }, [connectionType, onSuccess]);

    const hasAppId = !!META_APP_ID && META_APP_ID !== 'your_app_id_here';

    return (
        <div className="space-y-6">
            <div
                ref={containerRef}
                id="whatsapp-embedded-signup-container"
                className="border-border-light bg-muted/20 min-h-[280px] rounded-lg border p-6"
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
                {!loading && !error && hasAppId && sdkReady && (
                    <div className="flex flex-col items-center gap-4">
                        <p className="text-muted-foreground text-sm">
                            Clique para abrir o fluxo de conexão da Meta (login e seleção do
                            número).
                        </p>
                        <Button
                            type="button"
                            onClick={handleLaunchSignup}
                            className="bg-primary-gradient text-white hover:opacity-90"
                        >
                            Abrir fluxo da Meta
                        </Button>
                    </div>
                )}
                {!loading && !error && (!hasAppId || !sdkReady) && (
                    <div className="space-y-4">
                        <p className="text-muted-foreground text-sm">
                            {!hasAppId ? WhatsAppMessages.sdkNotLoaded : 'Carregando SDK da Meta…'}
                        </p>
                        {!hasAppId && (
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
