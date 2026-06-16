'use client';

import {
    getPoliciesAction,
    updateBookingPolicyAction,
    updateBusinessContextAction,
    updateCancellationPolicyAction,
    updateContentPolicyAction,
    updateEscalationPolicyAction,
} from '@/actions/presencia-policies';
import type {
    PresenciaPoliciesDTO,
    UpdateBookingPolicyDTO,
    UpdateCancellationPolicyDTO,
    UpdateContentPolicyDTO,
    UpdateEscalationPolicyDTO,
} from '@/api/presencia-policies';
import { handleError, showToast } from '@/lib/errors/handler';
import { useCallback, useEffect, useState } from 'react';

type LoadError = 'forbidden' | 'error' | null;

function isForbidden(err: unknown): boolean {
    if (!err || typeof err !== 'object') return false;
    if ((err as { status?: number }).status === 403) return true;
    if (err instanceof Error && err.message === 'Forbidden') return true;
    return false;
}

export function usePolicies() {
    const [policies, setPolicies] = useState<PresenciaPoliciesDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<LoadError>(null);
    const [saving, setSaving] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setLoadError(null);
        try {
            const data = await getPoliciesAction();
            setPolicies(data);
        } catch (err) {
            setLoadError(isForbidden(err) ? 'forbidden' : 'error');
            if (!isForbidden(err)) handleError(err, { toast: false });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const runSave = async (section: string, fn: () => Promise<unknown>) => {
        if (saving) return;
        setSaving(section);
        try {
            await fn();
            showToast({
                title: 'Salvo',
                message: 'Política atualizada com sucesso.',
                variant: 'success',
            });
            setSaving(null);
            await load();
        } catch (err) {
            setSaving(null);
            handleError(err, { toast: true });
        }
    };

    return {
        policies,
        loading,
        loadError,
        saving,
        load,
        saveBusinessContext: (context: string) =>
            runSave('businessContext', () => updateBusinessContextAction(context)),
        saveBooking: (body: UpdateBookingPolicyDTO) =>
            runSave('booking', () => updateBookingPolicyAction(body)),
        saveCancellation: (body: UpdateCancellationPolicyDTO) =>
            runSave('cancellation', () => updateCancellationPolicyAction(body)),
        saveContent: (body: UpdateContentPolicyDTO) =>
            runSave('content', () => updateContentPolicyAction(body)),
        saveEscalation: (body: UpdateEscalationPolicyDTO) =>
            runSave('escalation', () => updateEscalationPolicyAction(body)),
    };
}
