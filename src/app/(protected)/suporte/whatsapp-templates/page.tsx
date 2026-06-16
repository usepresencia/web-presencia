'use client';

import { isInternalUser } from '@/lib/auth/auth.utils';
import { handleError, showToast } from '@/lib/errors/handler';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Button } from '@/lib/ui/button';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Loader2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
    useCreateWhatsAppTemplate,
    useDeleteWhatsAppTemplate,
    useWhatsAppTemplates,
} from './_hooks/useWhatsAppTemplates';

function TemplateList() {
    const { data: templates, isLoading } = useWhatsAppTemplates();
    const { mutate: deleteTemplate, isPending: isDeleting } = useDeleteWhatsAppTemplate();

    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                {[1, 2, 3].map(i => (
                    <div key={i} className="bg-muted h-20 animate-pulse rounded-lg" />
                ))}
            </div>
        );
    }

    if (!templates || templates.length === 0) {
        return (
            <p className="text-muted-foreground py-8 text-center text-sm">
                Nenhum template cadastrado.
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            {templates.map(t => (
                <div
                    key={t.id}
                    className="border-border-light bg-card flex items-start justify-between rounded-lg border p-3"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-foreground text-sm font-medium">{t.name}</p>
                        <p className="text-muted-foreground text-xs">Idioma: {t.language}</p>
                        {t.bodyText && (
                            <p className="text-muted-foreground mt-1 truncate text-xs">
                                {t.bodyText}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() =>
                            deleteTemplate(t.id, {
                                onError: err => handleError(err, { toast: true }),
                            })
                        }
                        className="text-muted-foreground hover:text-destructive ml-3 shrink-0 transition-colors disabled:opacity-50"
                        title="Remover template"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}

function CreateTemplateForm() {
    const [name, setName] = useState('');
    const [language, setLanguage] = useState('pt_BR');
    const [bodyText, setBodyText] = useState('');
    const [wabaId, setWabaId] = useState('');
    const [category, setCategory] = useState<'MARKETING' | 'UTILITY' | 'AUTHENTICATION'>('UTILITY');
    const { mutate: create, isPending } = useCreateWhatsAppTemplate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        create(
            {
                name,
                language,
                bodyText: bodyText || undefined,
                waba_id: wabaId,
                category,
            },
            {
                onSuccess: () => {
                    showToast({
                        title: 'Sucesso',
                        message: 'Template cadastrado.',
                        variant: 'success',
                    });
                    setName('');
                    setLanguage('pt_BR');
                    setBodyText('');
                    setWabaId('');
                    setCategory('UTILITY');
                },
                onError: err => handleError(err, { toast: true }),
            },
        );
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="templateName">
                    Nome (igual ao cadastrado na Meta)
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="templateName"
                    placeholder="hello_world"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="templateWabaId">
                    WABA ID
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="templateWabaId"
                    placeholder="123456789"
                    value={wabaId}
                    onChange={e => setWabaId(e.target.value)}
                    required
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <span className="text-foreground text-sm font-medium">Categoria</span>
                <DropdownMenu
                    triggerSize="default"
                    triggerClassName="border-input bg-background text-foreground w-full rounded-md border px-3 py-2 text-sm hover:bg-muted hover:text-primary"
                    options={[
                        { label: 'Utilidade', onClick: () => setCategory('UTILITY') },
                        { label: 'Marketing', onClick: () => setCategory('MARKETING') },
                        { label: 'Autenticação', onClick: () => setCategory('AUTHENTICATION') },
                    ]}
                >
                    <span className="flex-1 text-left">
                        {category === 'UTILITY'
                            ? 'Utilidade'
                            : category === 'MARKETING'
                              ? 'Marketing'
                              : 'Autenticação'}
                    </span>
                </DropdownMenu>
            </div>
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="templateLanguage">
                    Idioma
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="templateLanguage"
                    placeholder="pt_BR"
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                    required
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="templateBodyText">
                    Texto do corpo (opcional, para visualização local)
                </label>
                <textarea
                    id="templateBodyText"
                    placeholder="Olá! Como posso ajudar?"
                    value={bodyText}
                    onChange={e => setBodyText(e.target.value)}
                    rows={3}
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                />
            </div>
            <Button type="submit" disabled={isPending} className="self-start">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Cadastrar
            </Button>
        </form>
    );
}

export default function SuporteWhatsAppTemplatesPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isInternalUser(user)) {
            router.replace('/dashboard');
        }
    }, [user, isLoading, router]);

    if (isLoading || !isInternalUser(user)) return null;

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            <div>
                <h1 className="text-foreground text-xl font-semibold">WhatsApp · Templates</h1>
                <p className="text-muted-foreground mt-1 text-sm">
                    Gerencie os templates de WhatsApp disponíveis para iniciar conversas no Sandbox.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-3">
                    <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                        Templates cadastrados
                    </h2>
                    <TemplateList />
                </div>

                <div className="flex flex-col gap-3">
                    <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                        Adicionar template
                    </h2>
                    <div className="border-border-light bg-card rounded-lg border p-4">
                        <CreateTemplateForm />
                    </div>
                </div>
            </div>
        </div>
    );
}
