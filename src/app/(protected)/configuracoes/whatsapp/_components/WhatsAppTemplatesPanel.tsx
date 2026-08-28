'use client';

import type { CreateWhatsAppTemplateBody, WhatsAppTemplate } from '@/api/whatsapp';
import { Button } from '@/lib/ui/button';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Loader2, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';

type Category = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';

const CATEGORY_LABELS: Record<Category, string> = {
    UTILITY: 'Utilidade',
    MARKETING: 'Marketing',
    AUTHENTICATION: 'Autenticação',
};

interface WhatsAppTemplatesPanelProps {
    templates: WhatsAppTemplate[];
    isLoading: boolean;
    unavailable: boolean;
    creating: boolean;
    deletingId: string | null;
    onCreate: (body: CreateWhatsAppTemplateBody) => Promise<boolean>;
    onDelete: (id: string) => void;
}

export function WhatsAppTemplatesPanel({
    templates,
    isLoading,
    unavailable,
    creating,
    deletingId,
    onCreate,
    onDelete,
}: WhatsAppTemplatesPanelProps) {
    const [name, setName] = useState('');
    const [wabaId, setWabaId] = useState('');
    const [category, setCategory] = useState<Category>('UTILITY');
    const [language, setLanguage] = useState('pt_BR');
    const [bodyText, setBodyText] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const ok = await onCreate({
            name,
            language,
            category,
            waba_id: wabaId,
            bodyText: bodyText || undefined,
        });
        if (ok) {
            setName('');
            setWabaId('');
            setCategory('UTILITY');
            setLanguage('pt_BR');
            setBodyText('');
        }
    };

    if (unavailable) {
        return (
            <div className="px-4 py-6 sm:px-8">
                <h4 className="text-foreground font-semibold">Templates</h4>
                <p className="text-muted-foreground mt-1 text-sm">
                    Disponível em breve para este número.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="px-4 pt-4 pb-0 sm:px-6">
                <h3 className="text-foreground text-lg font-semibold">
                    Templates de Mensagem
                    {!isLoading && templates.length > 0 && ` (${templates.length})`}
                </h3>
                <p className="text-muted-foreground mt-1 text-sm">
                    Gerencie os templates aprovados para iniciar conversas via WhatsApp.
                </p>
                <div
                    className="from-primary/30 mt-4 h-px w-[60%] bg-linear-to-r to-transparent"
                    aria-hidden
                />
            </div>

            <div className="px-4 py-6 sm:px-8">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Lista */}
                    <div className="flex flex-col gap-3">
                        <h4 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                            Templates cadastrados
                        </h4>
                        {isLoading ? (
                            <div className="flex flex-col gap-2">
                                {[1, 2].map(i => (
                                    <div
                                        key={i}
                                        className="bg-muted h-16 animate-pulse rounded-lg"
                                    />
                                ))}
                            </div>
                        ) : templates.length === 0 ? (
                            <p className="text-muted-foreground py-4 text-center text-sm">
                                Nenhum template cadastrado.
                            </p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {templates.map(t => (
                                    <div
                                        key={t.id}
                                        className="border-accent/10 bg-card flex items-start justify-between rounded-lg border p-3 shadow-sm"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-foreground text-sm font-medium">
                                                {t.name}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                {t.language} · {t.category}
                                                {t.status && ` · ${t.status}`}
                                            </p>
                                            {t.bodyText && (
                                                <p className="text-muted-foreground mt-0.5 truncate text-xs">
                                                    {t.bodyText}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            disabled={deletingId === t.id}
                                            onClick={() => onDelete(t.id)}
                                            className="text-muted-foreground hover:text-destructive ml-3 shrink-0 transition-colors disabled:opacity-50"
                                            title="Remover"
                                        >
                                            {deletingId === t.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Formulário */}
                    <div className="flex flex-col gap-3">
                        <h4 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                            Adicionar template
                        </h4>
                        <div className="border-accent/10 bg-card rounded-lg border p-4 shadow-sm">
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        className="text-foreground text-sm font-medium"
                                        htmlFor="tpl-name"
                                    >
                                        Nome (igual ao cadastrado na Meta)
                                    </label>
                                    <input
                                        id="tpl-name"
                                        placeholder="hello_world"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        required
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        className="text-foreground text-sm font-medium"
                                        htmlFor="tpl-waba"
                                    >
                                        WABA ID
                                    </label>
                                    <input
                                        id="tpl-waba"
                                        placeholder="123456789"
                                        value={wabaId}
                                        onChange={e => setWabaId(e.target.value)}
                                        required
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-foreground text-sm font-medium">
                                        Categoria
                                    </span>
                                    <DropdownMenu
                                        triggerSize="default"
                                        triggerClassName="border-input bg-background text-foreground w-full rounded-md border px-3 py-2 text-sm hover:bg-muted hover:text-primary/50"
                                        options={[
                                            {
                                                label: 'Utilidade',
                                                onClick: () => setCategory('UTILITY'),
                                            },
                                            {
                                                label: 'Marketing',
                                                onClick: () => setCategory('MARKETING'),
                                            },
                                            {
                                                label: 'Autenticação',
                                                onClick: () => setCategory('AUTHENTICATION'),
                                            },
                                        ]}
                                    >
                                        <span className="flex-1 text-left">
                                            {CATEGORY_LABELS[category]}
                                        </span>
                                    </DropdownMenu>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        className="text-foreground text-sm font-medium"
                                        htmlFor="tpl-lang"
                                    >
                                        Idioma
                                    </label>
                                    <input
                                        id="tpl-lang"
                                        placeholder="pt_BR"
                                        value={language}
                                        onChange={e => setLanguage(e.target.value)}
                                        required
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        className="text-foreground text-sm font-medium"
                                        htmlFor="tpl-body"
                                    >
                                        Texto do corpo{' '}
                                        <span className="text-muted-foreground font-normal">
                                            (opcional)
                                        </span>
                                    </label>
                                    <textarea
                                        id="tpl-body"
                                        placeholder="Olá! Como posso ajudar?"
                                        value={bodyText}
                                        onChange={e => setBodyText(e.target.value)}
                                        rows={3}
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    />
                                </div>
                                <Button type="submit" disabled={creating} className="self-start">
                                    {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Cadastrar
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
