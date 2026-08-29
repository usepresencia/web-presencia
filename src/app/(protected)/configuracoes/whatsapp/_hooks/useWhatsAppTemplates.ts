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
import { ApiError } from '@/api/errors';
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
        setIsLoading(true);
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

    /**
     * Devolve `true` quando a Meta aceitou o template (ou, no sandbox, quando salvou
     * localmente), ou a mensagem de erro específica quando a Meta rejeitou — pra o
     * modal mostrar exatamente o motivo em vez de um erro genérico.
     */
    const createTemplate = useCallback(
        async (body: CreateWhatsAppTemplateBody): Promise<true | string> => {
            setCreating(true);
            try {
                const created = await createWhatsAppTemplateAction(body);
                setTemplates(prev => [...prev, created]);
                showToast(
                    created.status
                        ? {
                              title: 'Enviado para aprovação da Meta',
                              message: `"${body.name}" — status atual: ${created.status}.`,
                              variant: 'success',
                          }
                        : {
                              title: 'Template cadastrado',
                              message: body.name,
                              variant: 'success',
                          },
                );
                return true;
            } catch (err) {
                // BadRequestException do backend carrega o motivo real da rejeição da
                // Meta (errorUserMsg), já curado pra exibição — diferente do resto do
                // app, aqui vale mostrar a mensagem específica, não uma genérica.
                if (err instanceof ApiError && err.status === 400 && err.message) {
                    return err.message;
                }
                handleError(err, { toast: true });
                return 'Não foi possível enviar o template para a Meta. Tente novamente.';
            } finally {
                setCreating(false);
            }
        },
        [],
    );

    /** Remove no backend e sincroniza o estado local — reaproveitado pelo delete e pelo primeiro passo do update. */
    const removeTemplate = useCallback(async (id: string) => {
        await deleteWhatsAppTemplateAction(id);
        setTemplates(prev => prev.filter(t => t.id !== id));
    }, []);

    /**
     * Edita e reenvia um template pra aprovação. A Meta não suporta editar um
     * template já enviado, então isso remove o antigo e cria um novo com os
     * dados atualizados — mesmo contrato de retorno do createTemplate.
     */
    const updateTemplate = useCallback(
        async (id: string, body: CreateWhatsAppTemplateBody): Promise<true | string> => {
            try {
                await removeTemplate(id);
            } catch (err) {
                handleError(err, { toast: true });
                return 'Não foi possível remover a versão anterior do template.';
            }
            return createTemplate(body);
        },
        [createTemplate, removeTemplate],
    );

    const deleteTemplate = useCallback(
        async (id: string) => {
            setDeletingId(id);
            const name = templates.find(t => t.id === id)?.name ?? id;
            try {
                await removeTemplate(id);
                showToast({ title: 'Template removido', message: name, variant: 'success' });
            } catch (err) {
                handleError(err, { toast: true });
            } finally {
                setDeletingId(null);
            }
        },
        [templates, removeTemplate],
    );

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
        updateTemplate,
        deleteTemplate,
        uploadMedia,
        refetch: load,
    };
}
