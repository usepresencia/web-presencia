/**
 * Modal para agendar novo atendimento: seleção de contato, serviço, data e horário.
 *
 * @module NewAppointmentModal
 * @author agendaflow.com.br
 */

'use client';

import type {
    ProfessionalContactDTO,
    ProfessionalServiceDTO,
} from '@/lib/api-client';
import { professionalApi } from '@/lib/api-client';
import { dismissToasts, handleError, showLoadingToast, showToast } from '@/lib/errors/handler';
import { Appointment as AppointmentMessages } from '@/lib/errors/messages';
import { validateNewAppointmentPayload } from '../_schemas/newAppointment';
import { useRouter } from 'next/navigation';
import { getDayRange } from '@/app/(protected)/agenda/_utils/agenda';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Clock, Scissors } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { ptBR } from 'react-day-picker/locale';
import { X } from 'lucide-react';
import {
    getConflictingAppointment,
    timeToMinutes,
    type AvailableSlot,
} from '../_utils/available-slots';

const WEEKDAY_NAMES = [
    'domingo',
    'segunda-feira',
    'terça-feira',
    'quarta-feira',
    'quinta-feira',
    'sexta-feira',
    'sábado',
];

interface NewAppointmentModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    contact: ProfessionalContactDTO;
    onSuccess?: () => void;
}

const delayMs = (ms: number) =>
    new Promise<void>(r => setTimeout(r, ms));

export function NewAppointmentModal({
    open,
    onOpenChange,
    contact,
    onSuccess,
}: NewAppointmentModalProps) {
    const router = useRouter();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedService, setSelectedService] =
        useState<ProfessionalServiceDTO | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
    const [showCustomTime, setShowCustomTime] = useState(false);
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    const { data: services = [], isLoading: loadingServices } = useQuery({
        queryKey: ['professional', 'services', 'active'],
        queryFn: () => professionalApi.getMyServices(false),
        enabled: open,
    });

    const dateFrom = selectedDate ? getDayRange(selectedDate).dateFrom : null;
    const dateTo = selectedDate ? getDayRange(selectedDate).dateTo : null;

    const { data: slotsResponse } = useQuery({
        queryKey: ['professional', 'slots', dateFrom ?? '', selectedService?.id ?? ''],
        queryFn: () =>
            dateFrom
                ? professionalApi.getMySlots(dateFrom, selectedService?.id)
                : Promise.resolve({ standardStarts: [], quickFitStarts: [] }),
        enabled: open && step >= 2 && !!dateFrom,
    });

    const { data: appointmentsOfDay = [] } = useQuery({
        queryKey: ['professional', 'appointments', dateFrom, dateTo],
        queryFn: () =>
            dateFrom && dateTo
                ? professionalApi.getMyAppointments({ dateFrom, dateTo })
                : Promise.resolve([]),
        enabled: open && step >= 2 && !!dateFrom && !!dateTo,
    });

    const slots: AvailableSlot[] = (() => {
        if (!slotsResponse?.standardStarts?.length) return [];
        // A API envia horários BRT com sufixo Z nominal:
        // e.g. "2026-02-24T18:00:00.000Z" significa 18:00 BRT, não 18:00 UTC.
        // Não devemos converter UTC→BRT: lemos HH:MM direto da string ISO.
        const nowLocal = new Date();
        const nowMinutes = nowLocal.getHours() * 60 + nowLocal.getMinutes();
        const todayDateStr = [
            nowLocal.getFullYear(),
            String(nowLocal.getMonth() + 1).padStart(2, '0'),
            String(nowLocal.getDate()).padStart(2, '0'),
        ].join('-');
        return slotsResponse.standardStarts
            .map((iso: string) => {
                const time = iso.substring(11, 16); // HH:MM sem conversão de fuso
                return { time, dateTime: iso };
            })
            .filter((s: AvailableSlot) => {
                const slotDateStr = s.dateTime.substring(0, 10); // YYYY-MM-DD
                if (slotDateStr > todayDateStr) return true;
                if (slotDateStr < todayDateStr) return false;
                // Mesmo dia: filtra horários já passados comparando HH:MM locais
                const slotMinutes =
                    Number(s.dateTime.substring(11, 13)) * 60 +
                    Number(s.dateTime.substring(14, 16));
                return slotMinutes > nowMinutes;
            });
    })();

    const resetState = useCallback(() => {
        setStep(1);
        setSelectedService(null);
        setSelectedDate(null);
        setSelectedSlot(null);
        setShowCustomTime(false);
        setCustomStart('');
        setCustomEnd('');
    }, []);

    useEffect(() => {
        if (!open) resetState();
    }, [open, resetState]);

    const handleClose = useCallback(() => {
        onOpenChange(false);
    }, [onOpenChange]);

    const handleSelectService = useCallback((service: ProfessionalServiceDTO) => {
        setSelectedService(service);
        setStep(2);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setSelectedDate(today);
        setSelectedSlot(null);
    }, []);

    const handleSelectSlot = useCallback((slot: AvailableSlot) => {
        setShowCustomTime(false);
        setSelectedSlot(slot);
        setStep(3);
    }, []);

    const handleUseCustomTime = useCallback(() => {
        if (!selectedDate || !customStart.trim() || !selectedService) return;
        const [h, m] = customStart.split(':').map(Number);
        const startDate = new Date(selectedDate);
        startDate.setHours(h ?? 0, m ?? 0, 0, 0);
        const now = new Date();
        if (startDate < now) {
            showToast({
                title: 'Horário inválido',
                message: 'Não é possível agendar em horário passado.',
                variant: 'error',
            });
            return;
        }
        const rangeStartMinutes = timeToMinutes(customStart.trim());
        const rangeEndMinutes = customEnd.trim()
            ? timeToMinutes(customEnd.trim())
            : rangeStartMinutes + selectedService.durationMinutes;
        const conflict = getConflictingAppointment(
            selectedDate,
            appointmentsOfDay,
            rangeStartMinutes,
            rangeEndMinutes,
        );
        if (conflict) {
            const conflictStart = new Date(conflict.dateTime);
            const conflictTime = `${String(conflictStart.getHours()).padStart(2, '0')}:${String(conflictStart.getMinutes()).padStart(2, '0')}`;
            showToast({
                title: 'Conflito de horário',
                message: `Você possui um agendamento com início previsto para ${conflictTime}.`,
                variant: 'error',
            });
            return;
        }
        setSelectedSlot({
            time: customStart.trim(),
            dateTime: startDate.toISOString(),
        });
        setStep(3);
    }, [selectedDate, customStart, customEnd, selectedService, appointmentsOfDay]);

    const handleConfirm = useCallback(async () => {
        if (!selectedService || !selectedSlot) return;
        const validation = validateNewAppointmentPayload({
            contactId: contact.id,
            serviceId: selectedService.id,
            slotDateTime: selectedSlot.dateTime,
        });
        if (!validation.success) {
            showToast({
                title: 'Atenção',
                message: validation.message,
                variant: 'warning',
            });
            return;
        }
        try {
            showLoadingToast({
                title: 'Agendando...',
                message: 'Criando o agendamento.',
            });
            await Promise.all([
                professionalApi.createAppointment({
                    contactId: contact.id,
                    serviceId: selectedService.id,
                    dateTime: selectedSlot.dateTime,
                }),
                delayMs(3000),
            ]);
            dismissToasts();
            showToast({
                title: 'Agendamento criado',
                message: 'O agendamento foi criado com sucesso.',
                variant: 'success',
                highlightTitle: true,
                actions: {
                    label: 'Ver agenda',
                    onClick: () => router.push('/agenda'),
                },
            });
            handleClose();
            onSuccess?.();
        } catch (err) {
            dismissToasts();
            handleError(err, {
                toast: true,
                message: AppointmentMessages.createError,
            });
        }
    }, [contact.id, selectedService, selectedSlot, handleClose, onSuccess, router]);

    if (!open) return null;

    const displayName = contact.name ?? 'Sem nome';
    const weekdayName =
        selectedDate != null
            ? WEEKDAY_NAMES[selectedDate.getDay()]
            : '';
    const dayOfMonth = selectedDate != null ? selectedDate.getDate() : 0;
    const monthName = selectedDate != null ? selectedDate.toLocaleString('pt-BR', { month: 'long' }) : '';
    const preposition =
        selectedDate != null
            ? selectedDate.getDay() >= 1 && selectedDate.getDay() <= 5
                ? 'da'
                : 'do'
            : '';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-[26rem] rounded-xl border border-primary/15 bg-card p-6 shadow-sm">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-foreground">
                        {step === 1 && 'Escolher serviço'}
                        {step === 2 && 'Escolher data e horário'}
                        {step === 3 && 'Confirmar agendamento'}
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {step === 1 && (
                    <>
                        {loadingServices ? (
                            <p className="text-sm text-muted-foreground">
                                Carregando serviços…
                            </p>
                        ) : services.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                {AppointmentMessages.noServices}
                            </p>
                        ) : (
                            <ul className="space-y-2">
                                {services.map(service => (
                                    <li key={service.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleSelectService(service)}
                                            className="flex w-full items-center gap-3 rounded-lg border border-primary/15 bg-muted/30 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                                        >
                                            <Scissors className="h-5 w-5 shrink-0 text-muted-foreground" />
                                            <div className="min-w-0 flex-1">
                                                <span className="font-medium text-foreground">
                                                    {service.name}
                                                </span>
                                                <span className="ml-2 text-sm text-muted-foreground">
                                                    {service.durationMinutes} min
                                                </span>
                                            </div>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                            >
                                Cancelar
                            </button>
                        </div>
                    </>
                )}

                {step === 2 && selectedService && (
                    <>
                        <div className="mb-4 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                            <Scissors className="h-4 w-4" />
                            {selectedService.name} ({selectedService.durationMinutes} min)
                        </div>
                        <div className="mb-4 flex justify-center">
                            <div className="rdp-root">
                                <DayPicker
                                    mode="single"
                                    selected={selectedDate ?? undefined}
                                    onSelect={d => {
                                        setSelectedDate(d ?? null);
                                        setSelectedSlot(null);
                                    }}
                                    disabled={{
                                        before: (() => {
                                            const t = new Date();
                                            t.setHours(0, 0, 0, 0);
                                            return t;
                                        })(),
                                    }}
                                    defaultMonth={selectedDate ?? new Date()}
                                    locale={ptBR}
                                    numberOfMonths={1}
                                />
                            </div>
                        </div>
                        {selectedDate && !showCustomTime && (
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">
                                    Horários disponíveis
                                </label>
                                {slots.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            {AppointmentMessages.noSlots}
                                        </p>
                                ) : (
                                    <div className="grid grid-cols-4 gap-2">
                                        {slots.map(slot => (
                                            <button
                                                key={slot.dateTime}
                                                type="button"
                                                onClick={() => handleSelectSlot(slot)}
                                                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/15 bg-card px-3 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                                            >
                                                <Clock className="h-3.5 w-3.5" />
                                                {slot.time}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        {selectedDate && showCustomTime && (
                            <div className="mb-4 flex justify-center">
                                <div className="grid w-full max-w-[17.5rem] grid-cols-2 gap-2">
                                    <div className="min-w-0">
                                        <label className="mb-1 block text-xs font-medium text-primary">
                                            Começo
                                        </label>
                                        <input
                                            type="time"
                                            value={customStart}
                                            onChange={e => setCustomStart(e.target.value)}
                                            className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <label className="mb-1 block text-xs font-medium text-primary">
                                            Fim
                                        </label>
                                        <input
                                            type="time"
                                            value={customEnd}
                                            onChange={e => setCustomEnd(e.target.value)}
                                            className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="mt-6 flex justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setSelectedService(null);
                                    setSelectedDate(null);
                                    setSelectedSlot(null);
                                    setShowCustomTime(false);
                                    setCustomStart('');
                                    setCustomEnd('');
                                }}
                                className="flex items-center gap-1 rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Voltar
                            </button>
                            <div className="flex gap-2">
                                {showCustomTime ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleUseCustomTime}
                                            disabled={!customStart.trim()}
                                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:opacity-90 disabled:opacity-50"
                                        >
                                            Usar este horário
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCustomTime(false);
                                                setCustomStart('');
                                                setCustomEnd('');
                                            }}
                                            className="rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                                        >
                                            Cancelar
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCustomTime(true);
                                                setSelectedSlot(null);
                                            }}
                                            className="rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                                        >
                                            Personalizado
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleClose}
                                            className="rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                                        >
                                            Cancelar
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {step === 3 && selectedService && selectedSlot && selectedDate && (
                    <>
                        <p className="text-foreground">
                            Confirmar agendamento para {displayName} às{' '}
                            {selectedSlot.time}h {preposition} {weekdayName},{' '}
                            {dayOfMonth} de {monthName}.
                        </p>
                        <div className="mt-6 flex justify-between">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(2);
                                    setSelectedSlot(null);
                                }}
                                className="flex items-center gap-1 rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Voltar
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirm}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:opacity-90"
                            >
                                Confirmar agendamento
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
