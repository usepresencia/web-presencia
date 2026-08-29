/**
 * Lista, cria e remove templates WhatsApp. Extraído pra hook porque o painel
 * de templates e o painel de detalhe da conexão (warnings de template pausado)
 * precisam do mesmo estado, sem duplicar fetch.
 *
 * @module useWhatsAppTemplates
 * @author presencia.com.br
 */
'use client';

import {
    createWhatsAppTemplateAction,
    deleteWhatsAppTemplateAction,
    getWhatsAppTemplatesAction,
    uploadWhatsAppTemplateMediaAction,
} from '@/actions/whatsapp';
import type { CreateWhatsAppTemplateBody, WhatsAppTemplate } from '@/api/whatsapp';
import { handleError, showToast } from '@/lib/errors/handler';
import { useCallback, useEffect, useState } from 'react';

export function useWhatsAppTemplates() {
    const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [unavailable, setUnavailable] = useState(false);
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [uploadingMedia, setUploadingMedia] = useState(false);

    const load = useCallback(async () => {
        try {
            const data = await getWhatsAppTemplatesAction();
            setTemplates(data);
        } catch (err) {
            const error = err as Error & { status?: number };
            if (error.status === 403) {
                setUnavailable(true);
            } else {
                handleError(err, { toast: true });
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const createTemplate = useCallback(async (body: CreateWhatsAppTemplateBody) => {
        setCreating(true);
        try {
            const created = await createWhatsAppTemplateAction(body);
            setTemplates(prev => [...prev, created]);
            showToast({ title: 'Template cadastrado', message: body.name, variant: 'success' });
            return true;
        } catch (err) {
            handleError(err, { toast: true });
            return false;
        } finally {
            setCreating(false);
        }
    }, []);

    const deleteTemplate = useCallback(async (id: string) => {
        setDeletingId(id);
        try {
            await deleteWhatsAppTemplateAction(id);
            setTemplates(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            handleError(err, { toast: true });
        } finally {
            setDeletingId(null);
        }
    }, []);

    const uploadMedia = useCallback(async (file: File): Promise<string | null> => {
        setUploadingMedia(true);
        try {
            const { handle } = await uploadWhatsAppTemplateMediaAction(file);
            return handle;
        } catch (err) {
            handleError(err, { toast: true });
            return null;
        } finally {
            setUploadingMedia(false);
        }
    }, []);

    return {
        templates,
        isLoading,
        unavailable,
        creating,
        deletingId,
        uploadingMedia,
        createTemplate,
        deleteTemplate,
        uploadMedia,
    };
}
