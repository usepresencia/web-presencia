/**
 * Step de integração: container para o Embedded Signup da Meta (ou fallback para desenvolvimento).
 *
 * @module WhatsAppEmbeddedSignupStep
 * @author agendaflow.com.br
 */
'use client';

import { getMetaAppId } from '@/lib/config/env.client';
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
                version: 'v21.0',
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
                        cb: (r: { authResponse?: unknown }) => void,
                        opts: { config_id?: string },
                    ) => void;
                };
            }
        ).FB;
        if (!FB) {
            setError(WhatsAppMessages.sdkNotLoaded);
            setLoading(false);
            return;
        }
        FB.login(
            response => {
                setLoading(false);
                if (response.authResponse) {
                    const auth = response.authResponse as {
                        code?: string;
                        waba_id?: string;
                        phone_number_id?: string;
                    };
                    if (auth.code && auth.waba_id && auth.phone_number_id) {
                        onSuccess({
                            code: auth.code,
                            waba_id: auth.waba_id,
                            phone_number_id: auth.phone_number_id,
                            connection_type: connectionType,
                        }).catch(() => setError(WhatsAppMessages.saveConnectionError));
                    }
                }
            },
            { config_id: undefined },
        );
    }, [connectionType, onSuccess]);

    const hasAppId = !!META_APP_ID && META_APP_ID !== 'your_app_id_here';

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
                {!loading && !error && hasAppId && sdkReady && (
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
