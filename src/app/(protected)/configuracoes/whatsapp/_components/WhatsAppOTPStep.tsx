/**
 * Passo do fluxo de plataforma exclusiva: solicita e verifica OTP.
 *
 * @module WhatsAppOTPStep
 * @author agendaflow.com.br
 */
'use client';

import { Button } from '@/lib/ui/button';
import { Input } from '@/lib/ui/input';
import { AsYouType, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';
import { ArrowLeft, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import { ChangeEvent, useState } from 'react';

interface WhatsAppOTPStepProps {
    isOtpSent: boolean;
    otpPhoneNumber: string;
    onRequestCode: (phone: string, method: 'SMS' | 'VOICE') => Promise<void>;
    onVerifyCode: (code: string) => Promise<void>;
    onBack: () => void;
}

export function WhatsAppOTPStep({
    isOtpSent,
    otpPhoneNumber,
    onRequestCode,
    onVerifyCode,
    onBack,
}: WhatsAppOTPStepProps) {
    const [displayPhone, setDisplayPhone] = useState('');
    const [selectedCountry, setSelectedCountry] = useState<CountryCode>('BR');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [phoneError, setPhoneError] = useState('');

    const handleRequest = async (method: 'SMS' | 'VOICE') => {
        if (!displayPhone) return;

        setPhoneError('');
        const parsed = parsePhoneNumberFromString(displayPhone, selectedCountry);
        if (!parsed?.isValid()) {
            setPhoneError('Número de telefone inválido para o país selecionado');
            return;
        }

        setLoading(true);
        try {
            // Send E.164 format to backend
            await onRequestCode(parsed.number, method);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async () => {
        if (code.length !== 6) return;
        setLoading(true);
        try {
            await onVerifyCode(code);
        } finally {
            setLoading(false);
        }
    };

    const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        const formatter = new AsYouType(selectedCountry);
        const formatted = formatter.input(input);
        setDisplayPhone(formatted);
        setPhoneError('');
    };

    const handleCountryChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setSelectedCountry(e.target.value as CountryCode);
        setDisplayPhone('');
        setPhoneError('');
    };

    const handleCodeChange = (e: ChangeEvent<HTMLInputElement>) => {
        setCode(e.target.value.replace(/\D/g, ''));
    };

    // ── Estado 1: Digitar Telefone ──────────────────────────────────────────
    if (!isOtpSent) {
        return (
            <div className="mx-auto max-w-md space-y-6 py-4">
                <div className="space-y-2 text-center">
                    <div className="bg-primary/10 mx-auto flex h-12 w-12 items-center justify-center rounded-full">
                        <Phone className="text-primary h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold">Número Exclusivo</h3>
                    <p className="text-muted-foreground text-sm">
                        Insira o número que deseja conectar. Enviaremos um código de verificação.
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="country" className="text-sm font-medium">
                            País
                        </label>
                        <select
                            id="country"
                            value={selectedCountry}
                            onChange={handleCountryChange}
                            disabled={loading}
                            className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
                        >
                            <option value="BR">Brasil (+55)</option>
                            <option value="US">Estados Unidos (+1)</option>
                            <option value="MX">México (+52)</option>
                            <option value="AR">Argentina (+54)</option>
                            <option value="PT">Portugal (+351)</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="phone" className="text-sm font-medium">
                            Número de Telefone
                        </label>
                        <Input
                            id="phone"
                            placeholder={
                                selectedCountry === 'BR' ? '(11) 9 9999-9999' : '(555) 555-5555'
                            }
                            value={displayPhone}
                            onChange={handlePhoneChange}
                            disabled={loading}
                        />
                        {phoneError && <p className="text-destructive text-xs">{phoneError}</p>}
                        {!phoneError && (
                            <p className="text-muted-foreground text-xs">
                                O número será formatado automaticamente
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => handleRequest('SMS')}
                            disabled={loading || !displayPhone}
                        >
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Receber por SMS
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => handleRequest('VOICE')}
                            disabled={loading || !displayPhone}
                        >
                            <Phone className="mr-2 h-4 w-4" />
                            Receber por Voz
                        </Button>
                    </div>
                </div>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground w-full"
                    onClick={onBack}
                    disabled={loading}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar aos métodos
                </Button>
            </div>
        );
    }

    // ── Estado 2: Verificar Código ──────────────────────────────────────────
    return (
        <div className="mx-auto max-w-md space-y-6 py-4">
            <div className="space-y-2 text-center">
                <div className="bg-success-muted mx-auto flex h-12 w-12 items-center justify-center rounded-full">
                    <ShieldCheck className="text-success h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">Verifique seu número</h3>
                <p className="text-muted-foreground text-sm">
                    Enviamos um código de 6 dígitos para <strong>{otpPhoneNumber}</strong>.
                </p>
            </div>

            <div className="space-y-4">
                <div className="space-y-2">
                    <Input
                        placeholder="000000"
                        className="text-center text-2xl tracking-[0.5em]"
                        maxLength={6}
                        value={code}
                        onChange={handleCodeChange}
                        disabled={loading}
                    />
                </div>

                <Button
                    type="button"
                    className="bg-primary-gradient w-full text-white shadow-sm hover:opacity-90"
                    onClick={handleVerify}
                    disabled={loading || code.length !== 6}
                >
                    {loading ? 'Verificando...' : 'Confirmar e Conectar'}
                </Button>

                <div className="text-center">
                    <button
                        type="button"
                        className="text-primary text-xs hover:cursor-pointer hover:underline disabled:cursor-not-allowed"
                        onClick={() => handleRequest('SMS')}
                        disabled={loading}
                    >
                        Não recebeu? Enviar novamente
                    </button>
                </div>
            </div>

            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground w-full text-xs"
                onClick={onBack}
                disabled={loading}
            >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Alterar número
            </Button>
        </div>
    );
}
