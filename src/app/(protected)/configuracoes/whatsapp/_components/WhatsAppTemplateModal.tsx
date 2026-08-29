/**
 * Modal de criação/duplicação de template WhatsApp: header (texto ou mídia),
 * corpo com variáveis, footer, botões e preview ao vivo estilo WhatsApp.
 *
 * @module WhatsAppTemplateModal
 * @author presencia.com.br
 */
'use client';

import type {
    CreateWhatsAppTemplateBody,
    TemplateButtonInput,
    TemplateButtonType,
    TemplateHeaderFormat,
    WhatsAppTemplate,
} from '@/api/whatsapp';
import { cn } from '@/lib/ui/_utils/cn';
import { Button } from '@/lib/ui/button';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';

type Category = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
type HeaderChoice = 'NONE' | TemplateHeaderFormat;

const CATEGORY_LABELS: Record<Category, string> = {
    UTILITY: 'Utilidade',
    MARKETING: 'Marketing',
    AUTHENTICATION: 'Autenticação',
};

const HEADER_LABELS: Record<HeaderChoice, string> = {
    NONE: 'Nenhum',
    TEXT: 'Texto',
    IMAGE: 'Imagem',
    VIDEO: 'Vídeo',
    DOCUMENT: 'Documento',
};

const MEDIA_ACCEPT: Record<'IMAGE' | 'VIDEO' | 'DOCUMENT', string> = {
    IMAGE: 'image/jpeg,image/png',
    VIDEO: 'video/mp4',
    DOCUMENT: 'application/pdf',
};

const BUTTON_TYPE_LABELS: Record<TemplateButtonType, string> = {
    QUICK_REPLY: 'Resposta rápida',
    URL: 'Link',
    PHONE_NUMBER: 'Telefone',
    COPY_CODE: 'Copiar código',
};

function extractVariables(text: string): number[] {
    const found = new Set<number>();
    for (const match of text.matchAll(/\{\{(\d+)\}\}/g)) {
        found.add(Number(match[1]));
    }
    return Array.from(found).sort((a, b) => a - b);
}

function buttonLimitReached(buttons: TemplateButtonInput[], type: TemplateButtonType): boolean {
    if (buttons.length >= 10) return true;
    const countOfType = buttons.filter(b => b.type === type).length;
    if (type === 'URL') return countOfType >= 2;
    if (type === 'PHONE_NUMBER' || type === 'COPY_CODE') return countOfType >= 1;
    return false;
}

interface WhatsAppTemplateModalProps {
    open: boolean;
    onClose: () => void;
    /** Presente quando o modal abriu a partir de "Duplicar" — pré-preenche os campos, exceto o nome. */
    duplicateFrom: WhatsAppTemplate | null;
    wabaId: string;
    creating: boolean;
    uploadingMedia: boolean;
    onUploadMedia: (file: File) => Promise<string | null>;
    onCreate: (body: CreateWhatsAppTemplateBody) => Promise<boolean>;
}

export function WhatsAppTemplateModal({
    open,
    onClose,
    duplicateFrom,
    wabaId,
    creating,
    uploadingMedia,
    onUploadMedia,
    onCreate,
}: WhatsAppTemplateModalProps) {
    const [name, setName] = useState(duplicateFrom ? `${duplicateFrom.name}_copia` : '');
    const [category, setCategory] = useState<Category>(
        (duplicateFrom?.category as Category) ?? 'UTILITY',
    );
    const [language, setLanguage] = useState(duplicateFrom?.language ?? 'pt_BR');
    const [bodyText, setBodyText] = useState(duplicateFrom?.bodyText ?? '');
    const [bodyExampleValues, setBodyExampleValues] = useState<Record<number, string>>({});
    const [headerChoice, setHeaderChoice] = useState<HeaderChoice>(
        duplicateFrom?.headerFormat ?? 'NONE',
    );
    const [headerText, setHeaderText] = useState(duplicateFrom?.headerText ?? '');
    const [headerFile, setHeaderFile] = useState<File | null>(null);
    const [footerText, setFooterText] = useState(duplicateFrom?.footerText ?? '');
    const [buttons, setButtons] = useState<TemplateButtonInput[]>(duplicateFrom?.buttons ?? []);
    const [error, setError] = useState<string | null>(null);

    const variables = useMemo(() => extractVariables(bodyText), [bodyText]);

    if (!open) return null;

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError(null);

        if (headerChoice !== 'NONE' && headerChoice !== 'TEXT' && !headerFile && !duplicateFrom) {
            setError('Selecione um arquivo para o header.');
            return;
        }

        let mediaHandle: string | undefined;
        if (headerChoice !== 'NONE' && headerChoice !== 'TEXT') {
            if (headerFile) {
                const handle = await onUploadMedia(headerFile);
                if (!handle) return;
                mediaHandle = handle;
            } else if (duplicateFrom?.headerMediaHandle) {
                mediaHandle = duplicateFrom.headerMediaHandle;
            } else {
                setError('Selecione um arquivo para o header.');
                return;
            }
        }

        const bodyExamples = variables.length
            ? variables.map(v => bodyExampleValues[v] ?? '')
            : undefined;
        if (bodyExamples?.some(v => !v)) {
            setError('Preencha um valor de exemplo para cada variável do corpo.');
            return;
        }

        const ok = await onCreate({
            name,
            language,
            category,
            waba_id: wabaId,
            bodyText: bodyText || undefined,
            bodyExamples,
            header:
                headerChoice === 'NONE'
                    ? undefined
                    : headerChoice === 'TEXT'
                      ? { format: 'TEXT', text: headerText }
                      : { format: headerChoice, mediaHandle },
            footerText: footerText || undefined,
            buttons: buttons.length ? buttons : undefined,
        });
        if (ok) onClose();
    };

    const addButton = (type: TemplateButtonType) => {
        setButtons(prev => [...prev, { type, text: '' }]);
    };

    const updateButton = (index: number, patch: Partial<TemplateButtonInput>) => {
        setButtons(prev => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
    };

    const removeButton = (index: number) => {
        setButtons(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="border-primary/15 bg-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-sm">
                <div className="border-primary/15 flex items-center justify-between border-b px-6 py-4">
                    <h2 className="text-foreground text-xl font-semibold">
                        {duplicateFrom ? 'Duplicar template' : 'Novo template'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground rounded-lg p-1 transition-colors"
                        aria-label="Fechar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-[3fr_2fr]"
                >
                    <div className="flex flex-col gap-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-foreground text-sm font-medium">Nome</label>
                                <input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="hello_world"
                                    required
                                    className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-foreground text-sm font-medium">
                                    Idioma
                                </label>
                                <input
                                    value={language}
                                    onChange={e => setLanguage(e.target.value)}
                                    placeholder="pt_BR"
                                    required
                                    className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <span className="text-foreground text-sm font-medium">
                                    Categoria
                                </span>
                                <DropdownMenu
                                    triggerSize="default"
                                    triggerClassName="border-input bg-background text-foreground w-full rounded-md border px-3 py-2 text-sm hover:bg-muted"
                                    options={(
                                        ['UTILITY', 'MARKETING', 'AUTHENTICATION'] as const
                                    ).map(c => ({
                                        label: CATEGORY_LABELS[c],
                                        onClick: () => setCategory(c),
                                    }))}
                                >
                                    <span className="flex-1 text-left">
                                        {CATEGORY_LABELS[category]}
                                    </span>
                                </DropdownMenu>
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <span className="text-foreground text-sm font-medium">Header</span>
                            <DropdownMenu
                                triggerSize="default"
                                triggerClassName="border-input bg-background text-foreground w-full rounded-md border px-3 py-2 text-sm hover:bg-muted"
                                options={(
                                    ['NONE', 'TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT'] as const
                                ).map(h => ({
                                    label: HEADER_LABELS[h],
                                    onClick: () => {
                                        setHeaderChoice(h);
                                        setHeaderFile(null);
                                    },
                                }))}
                            >
                                <span className="flex-1 text-left">
                                    {HEADER_LABELS[headerChoice]}
                                </span>
                            </DropdownMenu>
                            {headerChoice === 'TEXT' && (
                                <input
                                    value={headerText}
                                    onChange={e => setHeaderText(e.target.value.slice(0, 60))}
                                    placeholder="Texto do header (máx. 60 caracteres)"
                                    className="border-input bg-background mt-2 w-full rounded-md border px-3 py-2 text-sm"
                                />
                            )}
                            {headerChoice !== 'NONE' && headerChoice !== 'TEXT' && (
                                <div className="mt-2 flex items-center gap-2">
                                    <input
                                        type="file"
                                        accept={MEDIA_ACCEPT[headerChoice]}
                                        onChange={e => setHeaderFile(e.target.files?.[0] ?? null)}
                                        className="text-muted-foreground text-sm"
                                    />
                                    {uploadingMedia && <Loader2 className="h-4 w-4 animate-spin" />}
                                    {!headerFile && duplicateFrom?.headerMediaHandle && (
                                        <span className="text-muted-foreground text-xs">
                                            Mantendo mídia original
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-foreground text-sm font-medium">
                                Corpo{' '}
                                <span className="text-muted-foreground font-normal">
                                    ({bodyText.length}/1024)
                                </span>
                            </label>
                            <textarea
                                value={bodyText}
                                onChange={e => setBodyText(e.target.value.slice(0, 1024))}
                                rows={4}
                                placeholder="Olá {{1}}, seu pedido {{2}} foi confirmado."
                                className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                            />
                            {variables.length > 0 && (
                                <div className="mt-1 flex flex-col gap-2">
                                    <span className="text-muted-foreground text-xs">
                                        Valores de exemplo (obrigatório para envio à Meta)
                                    </span>
                                    {variables.map(v => (
                                        <input
                                            key={v}
                                            value={bodyExampleValues[v] ?? ''}
                                            onChange={e =>
                                                setBodyExampleValues(prev => ({
                                                    ...prev,
                                                    [v]: e.target.value,
                                                }))
                                            }
                                            placeholder={`Exemplo para {{${v}}}`}
                                            className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-foreground text-sm font-medium">
                                Footer{' '}
                                <span className="text-muted-foreground font-normal">
                                    (opcional, {footerText.length}/60)
                                </span>
                            </label>
                            <input
                                value={footerText}
                                onChange={e => setFooterText(e.target.value.slice(0, 60))}
                                className="border-input bg-background w-full rounded-md border px-3 py-2 text-sm"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <span className="text-foreground text-sm font-medium">
                                    Botões ({buttons.length}/10)
                                </span>
                                <DropdownMenu
                                    triggerSize="default"
                                    hideChevron
                                    triggerClassName="text-primary text-xs font-medium px-2 py-1"
                                    options={(
                                        ['QUICK_REPLY', 'URL', 'PHONE_NUMBER', 'COPY_CODE'] as const
                                    ).map(t => ({
                                        label: BUTTON_TYPE_LABELS[t],
                                        disabled: buttonLimitReached(buttons, t),
                                        onClick: () => addButton(t),
                                    }))}
                                >
                                    <Plus className="h-3.5 w-3.5" /> Adicionar
                                </DropdownMenu>
                            </div>
                            {buttons.map((b, i) => (
                                <div
                                    key={i}
                                    className="border-input bg-background flex items-center gap-2 rounded-md border p-2"
                                >
                                    <span className="text-muted-foreground w-28 shrink-0 text-xs">
                                        {BUTTON_TYPE_LABELS[b.type]}
                                    </span>
                                    <input
                                        value={b.text}
                                        onChange={e =>
                                            updateButton(i, { text: e.target.value.slice(0, 25) })
                                        }
                                        placeholder="Texto do botão"
                                        className="min-w-0 flex-1 rounded border px-2 py-1 text-sm"
                                    />
                                    {b.type === 'URL' && (
                                        <input
                                            value={b.url ?? ''}
                                            onChange={e => updateButton(i, { url: e.target.value })}
                                            placeholder="https://..."
                                            className="min-w-0 flex-1 rounded border px-2 py-1 text-sm"
                                        />
                                    )}
                                    {b.type === 'PHONE_NUMBER' && (
                                        <input
                                            value={b.phoneNumber ?? ''}
                                            onChange={e =>
                                                updateButton(i, { phoneNumber: e.target.value })
                                            }
                                            placeholder="+5511999999999"
                                            className="min-w-0 flex-1 rounded border px-2 py-1 text-sm"
                                        />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeButton(i)}
                                        className="text-muted-foreground hover:text-destructive shrink-0"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {error && (
                            <p className="text-destructive text-sm" role="alert">
                                {error}
                            </p>
                        )}

                        <Button
                            type="submit"
                            disabled={creating || uploadingMedia}
                            className="self-start"
                        >
                            {(creating || uploadingMedia) && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            {duplicateFrom ? 'Duplicar' : 'Criar template'}
                        </Button>
                    </div>

                    <div className="flex flex-col gap-2">
                        <span className="text-foreground text-sm font-medium">Preview</span>
                        <div className="bg-muted rounded-xl p-4">
                            <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#dcf8c6] p-3 text-sm text-[#111]">
                                {headerChoice === 'TEXT' && headerText && (
                                    <p className="mb-1 font-semibold">{headerText}</p>
                                )}
                                {headerChoice !== 'NONE' && headerChoice !== 'TEXT' && (
                                    <div
                                        className={cn(
                                            'mb-1 flex h-24 items-center justify-center rounded bg-black/10 text-xs text-black/50',
                                        )}
                                    >
                                        {HEADER_LABELS[headerChoice]}
                                    </div>
                                )}
                                <p className="whitespace-pre-wrap">
                                    {variables.reduce(
                                        (text, v) =>
                                            text.replaceAll(
                                                `{{${v}}}`,
                                                bodyExampleValues[v] || `{{${v}}}`,
                                            ),
                                        bodyText || 'Corpo da mensagem aparece aqui.',
                                    )}
                                </p>
                                {footerText && (
                                    <p className="mt-1 text-xs text-black/50">{footerText}</p>
                                )}
                                {buttons.length > 0 && (
                                    <div className="mt-2 flex flex-col gap-1 border-t border-black/10 pt-2">
                                        {buttons.map((b, i) => (
                                            <span
                                                key={i}
                                                className="text-center text-xs font-medium text-[#00a5f4]"
                                            >
                                                {b.text || BUTTON_TYPE_LABELS[b.type]}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
