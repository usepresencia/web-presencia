/**
 * Modal de criação/duplicação de template WhatsApp: nome, categoria, idioma,
 * cabeçalho (texto ou mídia), corpo com variáveis, rodapé, botões e prévia
 * ao vivo estilo WhatsApp. Antes de enviar, um passo extra coleta um valor
 * de exemplo por variável (exigido pela Meta pra aprovar o template).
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
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import {
    ArrowLeft,
    Check,
    FileText,
    Info,
    KeyRound,
    Loader2,
    Megaphone,
    Plus,
    Trash2,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

type Category = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
type HeaderMode = 'TEXT' | TemplateHeaderFormat;
type Step = 'form' | 'examples';

const CATEGORY_OPTIONS: { value: Category; label: string; Icon: typeof Megaphone }[] = [
    { value: 'MARKETING', label: 'Marketing', Icon: Megaphone },
    { value: 'UTILITY', label: 'Utilidade', Icon: Info },
    { value: 'AUTHENTICATION', label: 'Autenticação', Icon: KeyRound },
];

const LANGUAGE_OPTIONS: { value: string; label: string }[] = [
    { value: 'pt_BR', label: 'Português (Brasil)' },
    { value: 'en_US', label: 'Inglês (EUA)' },
    { value: 'es_ES', label: 'Espanhol' },
];

const MEDIA_FORMAT_LABELS: Record<'IMAGE' | 'VIDEO' | 'DOCUMENT', string> = {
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

const NAME_PATTERN = /^[a-z0-9_]{3,512}$/;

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
    /** Presente quando o modal abriu a partir de "Duplicar" ou "Editar" — pré-preenche os campos. */
    sourceTemplate: WhatsAppTemplate | null;
    /** `true` quando sourceTemplate veio de "clicar no card pra editar" em vez de "Duplicar". */
    isEditing: boolean;
    wabaId: string;
    creating: boolean;
    uploadingMedia: boolean;
    onUploadMedia: (file: File) => Promise<string | null>;
    /** `true` quando a Meta aceitou o template; a mensagem específica de rejeição caso contrário. */
    onCreate: (body: CreateWhatsAppTemplateBody) => Promise<true | string>;
    /** Remove o template atual e recria com os dados editados (a Meta não suporta editar in-place). */
    onUpdate: (id: string, body: CreateWhatsAppTemplateBody) => Promise<true | string>;
}

export function WhatsAppTemplateModal({
    open,
    onClose,
    sourceTemplate,
    isEditing,
    wabaId,
    creating,
    uploadingMedia,
    onUploadMedia,
    onCreate,
    onUpdate,
}: WhatsAppTemplateModalProps) {
    const [step, setStep] = useState<Step>('form');
    const [name, setName] = useState(
        sourceTemplate ? (isEditing ? sourceTemplate.name : `${sourceTemplate.name}_copia`) : '',
    );
    const [category, setCategory] = useState<Category>(
        (sourceTemplate?.category as Category) ?? 'UTILITY',
    );
    const [language, setLanguage] = useState(sourceTemplate?.language ?? 'pt_BR');
    const [bodyText, setBodyText] = useState(sourceTemplate?.bodyText ?? '');
    const [bodyExampleValues, setBodyExampleValues] = useState<Record<number, string>>({});
    const [headerMode, setHeaderMode] = useState<HeaderMode>(
        sourceTemplate?.headerFormat ?? 'TEXT',
    );
    const [headerText, setHeaderText] = useState(sourceTemplate?.headerText ?? '');
    const [headerFile, setHeaderFile] = useState<File | null>(null);
    const [footerText, setFooterText] = useState(sourceTemplate?.footerText ?? '');
    const [buttons, setButtons] = useState<TemplateButtonInput[]>(sourceTemplate?.buttons ?? []);
    const [error, setError] = useState<string | null>(null);

    const variables = useMemo(() => extractVariables(bodyText), [bodyText]);
    const nameValid = NAME_PATTERN.test(name);

    if (!open) return null;

    const insertNextVariable = () => {
        const next = variables.length ? Math.max(...variables) + 1 : 1;
        setBodyText(prev => `${prev}{{${next}}}`.slice(0, 1024));
    };

    const buildHeaderInput = async (): Promise<
        CreateWhatsAppTemplateBody['header'] | 'blocked'
    > => {
        if (headerMode === 'TEXT') {
            return headerText.trim() ? { format: 'TEXT', text: headerText } : undefined;
        }
        if (headerFile) {
            const handle = await onUploadMedia(headerFile);
            if (!handle) return 'blocked';
            return { format: headerMode, mediaHandle: handle };
        }
        if (sourceTemplate?.headerMediaHandle) {
            return { format: headerMode, mediaHandle: sourceTemplate.headerMediaHandle };
        }
        setError('Selecione um arquivo para o cabeçalho de mídia.');
        return 'blocked';
    };

    const handleContinue = (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!nameValid) {
            setError(
                'Nome inválido: apenas letras minúsculas, números e "_", mínimo 3 caracteres.',
            );
            return;
        }
        if (headerMode !== 'TEXT' && !headerFile && !sourceTemplate?.headerMediaHandle) {
            setError('Selecione um arquivo para o cabeçalho de mídia.');
            return;
        }
        if (!bodyText.trim()) {
            setError('O corpo da mensagem é obrigatório.');
            return;
        }
        if (variables.length > 0) {
            setStep('examples');
            return;
        }
        void submit();
    };

    const handleFinalSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        if (variables.some(v => !bodyExampleValues[v])) {
            setError('Preencha um valor de exemplo para cada variável do corpo.');
            return;
        }
        void submit();
    };

    const submit = async () => {
        setError(null);
        const header = await buildHeaderInput();
        if (header === 'blocked') return;

        const bodyExamples = variables.length
            ? variables.map(v => bodyExampleValues[v] ?? '')
            : undefined;

        const body: CreateWhatsAppTemplateBody = {
            name,
            language,
            category,
            waba_id: wabaId,
            bodyText: bodyText || undefined,
            bodyExamples,
            header,
            footerText: footerText || undefined,
            buttons: buttons.length ? buttons : undefined,
        };
        const result =
            isEditing && sourceTemplate
                ? await onUpdate(sourceTemplate.id, body)
                : await onCreate(body);
        if (result === true) {
            onClose();
        } else {
            setError(result);
        }
    };

    const goBack = () => {
        if (step === 'examples') {
            setStep('form');
            setError(null);
        } else {
            onClose();
        }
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

    const busy = creating || uploadingMedia;

    // Portal pro <body>: a página de Configurações tem um cabeçalho com z-20
    // (ConfiguracoesContent.tsx) num stacking context irmão do conteúdo onde
    // este modal é renderizado — o z-50 daqui nunca compete com ele por estar
    // "preso" dentro do contexto do pai. Renderizar no body evita o problema.
    if (typeof document === 'undefined') return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="border-primary/15 bg-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-sm">
                <div className="border-primary/10 flex items-start justify-between gap-3 border-b px-6 py-5">
                    <div className="flex items-start gap-3">
                        <div className="bg-primary/15 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-foreground text-xl font-semibold">
                                {isEditing
                                    ? 'Editar template'
                                    : sourceTemplate
                                      ? 'Duplicar template'
                                      : 'Novo template'}
                            </h2>
                            <p className="text-muted-foreground mt-0.5 text-sm">
                                {step === 'examples'
                                    ? 'Informe um valor de exemplo para cada variável do corpo.'
                                    : 'Depois de salvar, o template será enviado para aprovação da Meta.'}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={goBack}
                        className="text-muted-foreground hover:text-foreground shrink-0 rounded-lg p-1 transition-colors"
                        aria-label={step === 'examples' ? 'Voltar' : 'Fechar'}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                </div>

                <form
                    id="whatsapp-template-form"
                    onSubmit={step === 'form' ? handleContinue : handleFinalSubmit}
                    className="scrollbar-none grid min-h-0 flex-1 grid-cols-1 gap-8 overflow-y-auto px-6 py-6 lg:grid-cols-[3fr_2fr] lg:overflow-visible"
                >
                    {step === 'form' ? (
                        <div className="scrollbar-none flex min-h-0 flex-col gap-6 overflow-y-auto pr-1">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                    Nome do template
                                </label>
                                <input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="ex: confirmacao_agendamento"
                                    required
                                    className="border-input bg-muted/40 placeholder:text-muted-foreground/70 w-full rounded-xl border px-4 py-3 text-sm"
                                />
                                <p className="text-muted-foreground text-xs">
                                    Apenas letras minúsculas, números e &quot;_&quot;. Mínimo 3
                                    caracteres.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[3fr_2fr]">
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Categoria
                                    </span>
                                    <div className="grid grid-cols-3 gap-2">
                                        {CATEGORY_OPTIONS.map(({ value, label, Icon }) => {
                                            const active = category === value;
                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => setCategory(value)}
                                                    className={
                                                        active
                                                            ? 'border-primary bg-primary/10 text-primary flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium'
                                                            : 'border-input bg-muted/30 text-muted-foreground hover:text-foreground flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium'
                                                    }
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    {label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Idioma
                                    </span>
                                    <DropdownMenu
                                        triggerSize="default"
                                        triggerClassName="border-input bg-muted/40 text-foreground h-auto w-full rounded-xl border px-4 py-2 text-sm hover:bg-muted hover:text-foreground"
                                        options={LANGUAGE_OPTIONS.map(l => ({
                                            label: l.label,
                                            onClick: () => setLanguage(l.value),
                                        }))}
                                    >
                                        <span className="flex-1 text-left">
                                            {LANGUAGE_OPTIONS.find(l => l.value === language)
                                                ?.label ?? language}
                                        </span>
                                    </DropdownMenu>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Cabeçalho <span className="normal-case">(opcional)</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setHeaderMode(headerMode === 'TEXT' ? 'IMAGE' : 'TEXT');
                                            setHeaderFile(null);
                                        }}
                                        className="text-primary text-xs font-medium hover:underline"
                                    >
                                        {headerMode === 'TEXT'
                                            ? 'Usar mídia em vez de texto'
                                            : 'Usar texto em vez de mídia'}
                                    </button>
                                </div>
                                {headerMode === 'TEXT' ? (
                                    <>
                                        <input
                                            value={headerText}
                                            onChange={e =>
                                                setHeaderText(e.target.value.slice(0, 60))
                                            }
                                            placeholder="Ex: Confirmação"
                                            className="border-input bg-muted/40 placeholder:text-muted-foreground/70 w-full rounded-xl border px-4 py-3 text-sm"
                                        />
                                        <span className="text-muted-foreground self-end text-xs">
                                            {headerText.length}/60
                                        </span>
                                    </>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        <div className="grid grid-cols-3 gap-2">
                                            {(['IMAGE', 'VIDEO', 'DOCUMENT'] as const).map(f => (
                                                <button
                                                    key={f}
                                                    type="button"
                                                    onClick={() => setHeaderMode(f)}
                                                    className={
                                                        headerMode === f
                                                            ? 'border-primary bg-primary/10 text-primary rounded-xl border p-2 text-xs font-medium'
                                                            : 'border-input bg-muted/30 text-muted-foreground rounded-xl border p-2 text-xs font-medium'
                                                    }
                                                >
                                                    {MEDIA_FORMAT_LABELS[f]}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="file"
                                                accept={
                                                    MEDIA_ACCEPT[
                                                        headerMode as 'IMAGE' | 'VIDEO' | 'DOCUMENT'
                                                    ]
                                                }
                                                onChange={e =>
                                                    setHeaderFile(e.target.files?.[0] ?? null)
                                                }
                                                className="text-muted-foreground text-sm"
                                            />
                                            {uploadingMedia && (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            )}
                                            {!headerFile && sourceTemplate?.headerMediaHandle && (
                                                <span className="text-muted-foreground text-xs">
                                                    Mantendo mídia original
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Corpo da mensagem
                                    </label>
                                    <button
                                        type="button"
                                        onClick={insertNextVariable}
                                        className="border-input bg-muted/40 text-foreground hover:bg-muted inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium"
                                    >
                                        <Plus className="h-3 w-3" />
                                        Variável{' '}
                                        {`{{${variables.length ? Math.max(...variables) + 1 : 1}}}`}
                                    </button>
                                </div>
                                <textarea
                                    value={bodyText}
                                    onChange={e => setBodyText(e.target.value.slice(0, 1024))}
                                    rows={5}
                                    placeholder="Olá {{1}}, seu agendamento para {{2}} está confirmado."
                                    className="border-input bg-muted/40 placeholder:text-muted-foreground/70 w-full rounded-xl border px-4 py-3 text-sm"
                                />
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-muted-foreground">
                                        {variables.length > 0
                                            ? `${variables.length} variáveis detectadas`
                                            : ''}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {bodyText.length}/1024
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                    Rodapé <span className="normal-case">(opcional)</span>
                                </label>
                                <input
                                    value={footerText}
                                    onChange={e => setFooterText(e.target.value.slice(0, 60))}
                                    placeholder="Ex: Responda CANCELAR para desmarcar."
                                    className="border-input bg-muted/40 placeholder:text-muted-foreground/70 w-full rounded-xl border px-4 py-3 text-sm"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Botões <span className="normal-case">(opcional)</span> (
                                        {buttons.length}/10)
                                    </span>
                                    <DropdownMenu
                                        triggerSize="default"
                                        hideChevron
                                        openUpward
                                        triggerClassName="text-primary text-xs font-medium px-2 py-1"
                                        options={(
                                            [
                                                'QUICK_REPLY',
                                                'URL',
                                                'PHONE_NUMBER',
                                                'COPY_CODE',
                                            ] as const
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
                                        className="border-input bg-muted/30 flex items-center gap-2 rounded-xl border p-2"
                                    >
                                        <span className="text-muted-foreground w-28 shrink-0 text-xs">
                                            {BUTTON_TYPE_LABELS[b.type]}
                                        </span>
                                        <input
                                            value={b.text}
                                            onChange={e =>
                                                updateButton(i, {
                                                    text: e.target.value.slice(0, 25),
                                                })
                                            }
                                            placeholder="Texto do botão"
                                            className="bg-card min-w-0 flex-1 rounded-lg border px-2 py-1 text-sm"
                                        />
                                        {b.type === 'URL' && (
                                            <input
                                                value={b.url ?? ''}
                                                onChange={e =>
                                                    updateButton(i, { url: e.target.value })
                                                }
                                                placeholder="https://..."
                                                className="bg-card min-w-0 flex-1 rounded-lg border px-2 py-1 text-sm"
                                            />
                                        )}
                                        {b.type === 'PHONE_NUMBER' && (
                                            <input
                                                value={b.phoneNumber ?? ''}
                                                onChange={e =>
                                                    updateButton(i, { phoneNumber: e.target.value })
                                                }
                                                placeholder="+5511999999999"
                                                className="bg-card min-w-0 flex-1 rounded-lg border px-2 py-1 text-sm"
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
                        </div>
                    ) : (
                        <div className="scrollbar-none flex min-h-0 flex-col gap-4 overflow-y-auto pr-1">
                            <p className="text-muted-foreground text-sm">
                                A Meta exige um valor de exemplo por variável pra revisar o
                                template.
                            </p>
                            {variables.map(v => (
                                <div key={v} className="flex flex-col gap-1.5">
                                    <label className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                        Exemplo para {`{{${v}}}`}
                                    </label>
                                    <input
                                        value={bodyExampleValues[v] ?? ''}
                                        onChange={e =>
                                            setBodyExampleValues(prev => ({
                                                ...prev,
                                                [v]: e.target.value,
                                            }))
                                        }
                                        placeholder={`Valor de exemplo para {{${v}}}`}
                                        className="border-input bg-muted/40 w-full rounded-xl border px-4 py-3 text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                                Prévia no WhatsApp
                            </span>
                            <div className="bg-muted rounded-2xl p-4">
                                <div className="border-primary/10 bg-card rounded-xl border p-4 shadow-sm">
                                    {headerMode === 'TEXT' && headerText && (
                                        <p className="text-foreground mb-1 font-semibold">
                                            {headerText}
                                        </p>
                                    )}
                                    {headerMode !== 'TEXT' && (
                                        <div className="bg-muted text-muted-foreground mb-2 flex h-20 items-center justify-center rounded-lg text-xs">
                                            {MEDIA_FORMAT_LABELS[headerMode]}
                                        </div>
                                    )}
                                    <p className="text-foreground whitespace-pre-wrap">
                                        {bodyText || 'Corpo da mensagem aparece aqui.'}
                                    </p>
                                    {footerText && (
                                        <p className="text-muted-foreground mt-1 text-xs">
                                            {footerText}
                                        </p>
                                    )}
                                    {buttons.length > 0 && (
                                        <div className="border-primary/10 mt-2 flex flex-col gap-1 border-t pt-2">
                                            {buttons.map((b, i) => (
                                                <span
                                                    key={i}
                                                    className="text-primary text-center text-xs font-medium"
                                                >
                                                    {b.text || BUTTON_TYPE_LABELS[b.type]}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-muted-foreground mt-2 text-right text-[10px]">
                                        {new Date().toLocaleTimeString('pt-BR', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="border-primary/10 bg-muted/30 rounded-2xl border p-4">
                            <p className="text-foreground text-sm font-semibold">Boas práticas</p>
                            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                                {[
                                    'Use variáveis para personalizar',
                                    'Evite links encurtados',
                                    'Mensagens claras aprovam mais rápido',
                                ].map(tip => (
                                    <li
                                        key={tip}
                                        className="text-muted-foreground flex items-start gap-2"
                                    >
                                        <Check className="text-success mt-0.5 h-3.5 w-3.5 shrink-0" />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </form>

                {error && (
                    <p
                        className="text-destructive border-primary/10 border-t px-6 py-2 text-sm"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <div className="border-primary/10 flex items-center justify-between gap-3 border-t px-6 py-4">
                    <p className="text-muted-foreground text-xs">Aprovação da Meta em até 24h.</p>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={goBack}
                            className="border-input bg-background text-foreground hover:bg-muted rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors"
                        >
                            {step === 'examples' ? 'Voltar' : 'Cancelar'}
                        </button>
                        <button
                            type="submit"
                            form="whatsapp-template-form"
                            disabled={busy || !nameValid}
                            className="bg-primary-gradient text-primary-foreground inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90 disabled:opacity-40"
                        >
                            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isEditing
                                ? 'Reenviar para aprovação'
                                : sourceTemplate
                                  ? 'Duplicar'
                                  : 'Enviar para aprovação'}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
