/**
 * Hook que gerencia o carregamento, edição e salvamento do expediente do profissional.
 *
 * @module useAvailability
 * @author agendaflow.com.br
 */
'use client';

import {
    professionalApi,
    type AvailabilityResponse,
    type AvailabilityItemDto,
} from '@/lib/api-client';
import { handleError, showToast } from '@/lib/errors/handler';
import {
    buildDayRowsFromAvailability,
    DAY_LABELS,
    DEFAULT_END,
    DEFAULT_START,
    type DayWindow,
} from '../_utils/availability';
import { useCallback, useEffect, useState } from 'react';

export function useAvailability() {
    const [availability, setAvailability] = useState<AvailabilityResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [expandedDay, setExpandedDay] = useState<number | null>(null);
    const [allowOverrun, setAllowOverrun] = useState(false);
    const [dayRows, setDayRows] = useState<Record<number, DayWindow[]>>(() =>
        buildDayRowsFromAvailability([]),
    );

    const loadAvailability = useCallback(async () => {
        try {
            setLoading(true);
            const data = await professionalApi.getMyAvailability();
            setAvailability(data);
            setDayRows(buildDayRowsFromAvailability(data));
            try {
                const profile = await professionalApi.getMyProfile();
                setAllowOverrun(profile.allowOverrun ?? false);
            } catch (profileError) {
                // Profile endpoint pode não existir ainda (ex.: 404); mantém allowOverrun false
                setAllowOverrun(false);
            }
        } catch (error) {
            handleError(error, { toast: true, message: 'Erro ao carregar expediente' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAvailability();
    }, [loadAvailability]);

    const updateWindow = (
        dayOfWeek: number,
        windowIndex: number,
        patch: Partial<DayWindow>,
    ) => {
        setDayRows(prev => {
            const list = [...(prev[dayOfWeek] ?? [])];
            list[windowIndex] = { ...list[windowIndex], ...patch };
            return { ...prev, [dayOfWeek]: list };
        });
    };

    const addWindow = (dayOfWeek: number) => {
        setDayRows(prev => ({
            ...prev,
            [dayOfWeek]: [
                ...(prev[dayOfWeek] ?? []),
                { startTime: DEFAULT_START, endTime: DEFAULT_END },
            ],
        }));
    };

    const removeWindow = (dayOfWeek: number, windowIndex: number) => {
        setDayRows(prev => {
            const list = (prev[dayOfWeek] ?? []).filter(
                (_, i) => i !== windowIndex,
            );
            if (list.length === 0) {
                list.push({ startTime: '', endTime: '' });
            }
            return { ...prev, [dayOfWeek]: list };
        });
    };

    const setDayOpenClosed = (dayOfWeek: number, open: boolean) => {
        setDayRows(prev => {
            const windows = prev[dayOfWeek] ?? [];
            if (open) {
                const first = windows[0];
                return {
                    ...prev,
                    [dayOfWeek]: [
                        {
                            startTime: first?.startTime || DEFAULT_START,
                            endTime: first?.endTime || DEFAULT_END,
                        },
                        ...windows.slice(1),
                    ],
                };
            }
            return {
                ...prev,
                [dayOfWeek]: windows.map(w => ({
                    ...w,
                    startTime: '',
                    endTime: '',
                })),
            };
        });
    };

    const saveAvailability = useCallback(async () => {
        const items: AvailabilityItemDto[] = [];
        for (let d = 0; d <= 6; d++) {
            const windows = dayRows[d] ?? [];
            for (let i = 0; i < windows.length; i++) {
                const w = windows[i];
                if (!w.startTime.trim() || !w.endTime.trim()) continue;
                if (w.startTime >= w.endTime) {
                    showToast({
                        title: 'Atenção',
                        message: `${DAY_LABELS[d]} (janela ${i + 1}): horário de início deve ser anterior ao término.`,
                        variant: 'warning',
                    });
                    return;
                }
                items.push({
                    dayOfWeek: d,
                    startTime: w.startTime.trim(),
                    endTime: w.endTime.trim(),
                });
            }
        }
        if (items.length === 0) {
            showToast({
                title: 'Atenção',
                message: 'Marque pelo menos um dia como Aberto e preencha os horários.',
                variant: 'warning',
            });
            return;
        }
        try {
            setSaving(true);
            const updated = await professionalApi.putMyAvailability(items);
            try {
                await professionalApi.patchMyProfile({ allowOverrun });
            } catch {
                // Profile endpoint pode não existir (ex.: 404); expediente já foi salvo
            }
            setAvailability(updated);
            setDayRows(buildDayRowsFromAvailability(updated));
            showToast({
                title: 'Expediente salvo',
                message: 'Horários e opções foram atualizados.',
                variant: 'success',
            });
        } catch (error) {
            handleError(error, { toast: true, message: 'Erro ao salvar expediente' });
        } finally {
            setSaving(false);
        }
    }, [dayRows, allowOverrun]);

    return {
        availability,
        loading,
        saving,
        dayRows,
        expandedDay,
        setExpandedDay,
        allowOverrun,
        setAllowOverrun,
        loadAvailability,
        saveAvailability,
        updateWindow,
        addWindow,
        removeWindow,
        setDayOpenClosed,
    };
}
