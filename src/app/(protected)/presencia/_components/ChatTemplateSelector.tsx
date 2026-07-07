/**
 * Seletor de template aprovado do WhatsApp para reabrir conversas fora da janela de 24h.
 *
 * @module ChatTemplateSelector
 * @author presencia.com.br
 */

'use client';

import { getWhatsAppTemplatesAction } from '@/actions/whatsapp';
import type { WhatsAppTemplate } from '@/api/whatsapp';
import { handleError } from '@/lib/errors/handler';
import { useEffect, useState } from 'react';

interface ChatTemplateSelectorProps {
    onSend: (payload: { templateName: string; templateLanguage: string; content: string }) => void;
    disabled?: boolean;
}

export function ChatTemplateSelector({ onSend, disabled = false }: ChatTemplateSelectorProps) {
    const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
    const [selectedId, setSelectedId] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);
        getWhatsAppTemplatesAction()
            .then(result => {
                if (!isMounted) return;
                setTemplates(result);
                if (result.length > 0) setSelectedId(result[0].id);
            })
            .catch(err => {
                if (!isMounted) return;
                handleError(err, { toast: true });
            })
            .finally(() => {
                if (!isMounted) return;
                setIsLoading(false);
            });
        return () => {
            isMounted = false;
        };
    }, []);

    const handleSend = () => {
        const template = templates.find(t => t.id === selectedId);
        if (!template) return;
        onSend({
            templateName: template.name,
            templateLanguage: template.language,
            content: template.bodyText ?? template.name,
        });
    };

    if (isLoading) {
        return <span className="text-muted-foreground text-xs">Carregando templates...</span>;
    }

    if (templates.length === 0) {
        return (
            <span className="text-muted-foreground text-xs">
                Nenhum template aprovado disponível.
            </span>
        );
    }

    return (
        <div className="flex flex-1 items-center gap-2">
            <select
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
                disabled={disabled}
                className="bg-card border-border-light text-foreground flex-1 rounded-lg border px-2 py-1.5 text-sm outline-none disabled:cursor-default disabled:opacity-60"
            >
                {templates.map(template => (
                    <option key={template.id} value={template.id}>
                        {template.name} ({template.language})
                    </option>
                ))}
            </select>
            <button
                type="button"
                onClick={handleSend}
                disabled={disabled}
                className="bg-accent text-accent-foreground rounded-lg px-3 py-1.5 text-sm font-medium shadow-sm transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-60"
            >
                Enviar template
            </button>
        </div>
    );
}
