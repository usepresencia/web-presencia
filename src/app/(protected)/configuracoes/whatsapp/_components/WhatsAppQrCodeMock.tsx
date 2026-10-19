/**
 * Tela de QR Code para conectar via Evolution API. Mostra o QR real (base64
 * já pronto vindo da própria Evolution) e os estados de carregando/expirado.
 *
 * @module WhatsAppQrCodeMock
 * @author presencia.com.br
 */
'use client';

import { cn } from '@/lib/ui/_utils/cn';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface WhatsAppQrCodeMockProps {
    qrCodeBase64: string | null;
    starting: boolean;
    expired: boolean;
    error: string | null;
    onBack: () => void;
    onRegenerate: () => void;
}

export function WhatsAppQrCodeMock({
    qrCodeBase64,
    starting,
    expired,
    error,
    onBack,
    onRegenerate,
}: WhatsAppQrCodeMockProps) {
    return (
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <div className="border-border-light bg-card relative flex h-64 w-64 items-center justify-center rounded-2xl border p-4 shadow-(--shadow-card)">
                {starting && !qrCodeBase64 && (
                    <p className="text-muted-foreground text-sm">Gerando QR Code…</p>
                )}
                {error && (
                    <div className="flex flex-col items-center gap-2 px-4">
                        <AlertCircle className="text-destructive h-6 w-6" />
                        <p className="text-destructive text-sm">{error}</p>
                    </div>
                )}
                {!error && qrCodeBase64 && !expired && (
                    // eslint-disable-next-line @next/next/no-img-element -- data URI, não é um asset otimizável pelo next/image
                    <img
                        src={qrCodeBase64}
                        alt="QR Code para conectar o WhatsApp via Evolution API"
                        className="h-full w-full object-contain"
                    />
                )}
                {!error && qrCodeBase64 && expired && (
                    <div className="flex flex-col items-center gap-3 px-4">
                        <p className="text-muted-foreground text-sm">O QR Code expirou.</p>
                        <button
                            type="button"
                            onClick={onRegenerate}
                            disabled={starting}
                            className="bg-primary-gradient text-primary-foreground inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90 disabled:opacity-50"
                        >
                            <RefreshCw className={cn('h-4 w-4', starting && 'animate-spin')} />
                            Gerar novo QR Code
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-6 max-w-sm space-y-3 text-left">
                <p className="text-foreground text-sm font-semibold">Como conectar</p>
                <ol className="text-muted-foreground space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            1
                        </span>
                        Abra o WhatsApp no celular que vai ficar conectado
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            2
                        </span>
                        Toque em Configurações → Aparelhos conectados
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="bg-primary/15 text-primary flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                            3
                        </span>
                        Toque em Conectar aparelho e aponte a câmera pro código acima
                    </li>
                </ol>
            </div>

            <div className="mt-8 flex items-center gap-3">
                <button
                    type="button"
                    onClick={onBack}
                    className="border-border-light bg-background text-foreground hover:bg-muted rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
                >
                    Voltar
                </button>
            </div>
        </div>
    );
}
