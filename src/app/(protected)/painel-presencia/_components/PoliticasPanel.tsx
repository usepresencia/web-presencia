'use client';

import type { AssistantProfileMode } from '@/api/assistant';
import { Button } from '@/lib/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/lib/ui/tabs';
import { Loader2, LockKeyhole, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePolicies } from '../_hooks/usePolicies';
import { NumerosAutorizadosPanel } from './NumerosAutorizadosPanel';

const INPUT =
    'w-full rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60 disabled:cursor-not-allowed';
const TEXTAREA =
    'w-full resize-none rounded-lg border border-primary/15 bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60 disabled:cursor-not-allowed';
const LABEL = 'mb-1.5 block text-sm font-medium text-foreground';

function applyPhoneMask(digits: string): string {
    const d = digits.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `+55 (${d}`;
    if (d.length <= 3) return `+55 (${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 7) return `+55 (${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
    return `+55 (${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

function phoneToE164(masked: string): string {
    const digits = masked.replace(/\D/g, '');
    const local = digits.startsWith('55') ? digits.slice(2) : digits;
    return local.length === 11 ? `+55${local}` : '';
}

function e164ToMasked(e164: string): string {
    const digits = e164.replace(/\D/g, '');
    const local = digits.startsWith('55') ? digits.slice(2) : digits;
    return applyPhoneMask(local);
}

const triggerClassName =
    'relative rounded-none border-0 bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground after:absolute after:inset-x-0 after:bottom-0 after:-mb-px after:h-0.5 after:bg-transparent hover:rounded-t-md hover:bg-primary/30 hover:text-foreground data-[state=active]:rounded-t-md data-[state=active]:border-t data-[state=active]:border-primary/30 data-[state=active]:bg-primary/30 data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary';

function Toggle({
    value,
    onChange,
    label,
}: {
    value: boolean;
    onChange: (v: boolean) => void;
    label: string;
}) {
    return (
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={() => onChange(!value)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-accent' : 'bg-muted'}`}
            >
                <span
                    className={`bg-card inline-block h-4 w-4 transform rounded-full transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`}
                />
            </button>
            <span className="text-foreground text-sm font-medium">{label}</span>
            <span className="text-muted-foreground text-sm">{value ? 'Sim' : 'Não'}</span>
        </div>
    );
}

function ThresholdSlider({
    label,
    value,
    onChange,
    description,
}: {
    label: string;
    value: number;
    onChange: (v: number) => void;
    description?: string;
}) {
    return (
        <div className="space-y-1.5 rounded-lg p-3">
            <div className="flex items-center justify-between">
                <label className={LABEL + ' mb-0'}>{label}</label>
                <span className="bg-accent/10 text-accent rounded px-2 py-0.5 text-sm font-semibold tabular-nums">
                    {value}
                </span>
            </div>
            {description && <p className="text-muted-foreground text-xs">{description}</p>}
            <input
                type="range"
                min={1}
                max={10}
                value={value}
                onChange={e => onChange(Number(e.target.value))}
                style={{ '--pct': `${((value - 1) / 9) * 100}%` } as React.CSSProperties}
                className="[&::-webkit-slider-thumb]:bg-accent [&::-moz-range-thumb]:bg-accent w-full cursor-pointer appearance-none [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:[background:linear-gradient(to_right,var(--accent)_var(--pct),var(--border)_var(--pct))] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:[background:linear-gradient(to_right,var(--accent)_var(--pct),var(--border)_var(--pct))] [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full"
            />
            <div className="text-muted-foreground flex justify-between text-xs">
                <span>1 (Permissivo)</span>
                <span>10 (Rigoroso)</span>
            </div>
        </div>
    );
}

export function PoliticasPanel({ mode = 'external' }: { mode?: AssistantProfileMode }) {
    const {
        policies,
        loading,
        loadError,
        saving,
        load,
        saveBusinessContext,
        saveBooking,
        saveCancellation,
        saveContent,
        saveEscalation,
    } = usePolicies();

    // --- Contexto ---
    const [businessContext, setBusinessContext] = useState('');

    // --- Operacional ---
    const [maxAdvance, setMaxAdvance] = useState(60);
    const [minAdvance, setMinAdvance] = useState(0);
    const [allowReschedule, setAllowReschedule] = useState(true);
    const [maxReschedules, setMaxReschedules] = useState(2);
    const [rescheduleDeadline, setRescheduleDeadline] = useState(24);
    const [allowCancellation, setAllowCancellation] = useState(true);
    const [cancellationDeadline, setCancellationDeadline] = useState(24);

    // --- Conteúdo ---
    const [forbiddenTopics, setForbiddenTopics] = useState<string[]>([]);
    const [newTopic, setNewTopic] = useState('');

    // --- Escalação ---
    const [legalThreat, setLegalThreat] = useState(true);
    const [abusiveThreshold, setAbusiveThreshold] = useState(3);
    const [offTopicThreshold, setOffTopicThreshold] = useState(3);
    const [toolErrorThreshold, setToolErrorThreshold] = useState(4);
    const [frustratedThreshold, setFrustratedThreshold] = useState(2);
    const [dataNotFoundThreshold, setDataNotFoundThreshold] = useState(2);
    const [adminPhones, setAdminPhones] = useState<string[]>([]);
    const [newPhone, setNewPhone] = useState('');

    useEffect(() => {
        if (!policies) return;
        setBusinessContext(policies.businessContext ?? '');
        const op = policies.operational;
        if (op) {
            setMaxAdvance(op.maxAdvanceBookingDays);
            setMinAdvance(op.minAdvanceBookingDays);
            setAllowReschedule(op.allowReschedule);
            setMaxReschedules(op.maxReschedules);
            setRescheduleDeadline(op.rescheduleDeadlineHours);
            setAllowCancellation(op.allowCancellation);
            setCancellationDeadline(op.cancellationDeadlineHours);
        }
        const ct = policies.content;
        if (ct) {
            setForbiddenTopics(ct.forbiddenTopics ?? []);
        }
        const esc = policies.escalation;
        if (esc) {
            setLegalThreat(esc.escalateOnLegalThreat);
            setAbusiveThreshold(esc.abusiveLanguageThreshold ?? 3);
            setOffTopicThreshold(esc.offTopicThreshold ?? 3);
            setToolErrorThreshold(esc.toolErrorThreshold ?? 4);
            setFrustratedThreshold(esc.frustratedHighThreshold ?? 2);
            setDataNotFoundThreshold(esc.dataNotFoundThreshold ?? 2);
        }
        setAdminPhones(policies.escalationAdminPhones ?? []);
    }, [policies]);

    if (loading) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 items-center justify-center border">
                <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
        );
    }

    if (loadError === 'forbidden') {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col items-center justify-center gap-3 border p-8">
                <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
                    <LockKeyhole className="text-muted-foreground h-6 w-6" />
                </div>
                <p className="text-foreground text-center font-medium">
                    Funcionalidade não disponível
                </p>
                <p className="text-muted-foreground max-w-sm text-center text-sm">
                    Seu perfil não tem permissão para acessar as políticas deste tenant. Verifique
                    se seu perfil profissional está configurado e se a assinatura está ativa.
                </p>
            </div>
        );
    }

    if (loadError === 'error') {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col items-center justify-center gap-4 border p-8">
                <p className="text-muted-foreground text-center">
                    Não foi possível carregar as políticas.
                </p>
                <Button onClick={load}>Tentar novamente</Button>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex min-h-0 w-full flex-1 flex-col border">
            <Tabs defaultValue="contexto" className="flex min-h-0 w-full flex-1 flex-col">
                <div className="shrink-0 px-4 pt-4 pb-0 sm:px-6">
                    <TabsList className="text-foreground h-auto min-w-0 flex-1 justify-start gap-1 rounded-none bg-transparent px-0 py-0">
                        {(['contexto', 'operacional', 'conteudo', 'escalacao'] as const).map(
                            tab => (
                                <TabsTrigger key={tab} value={tab} className={triggerClassName}>
                                    {tab === 'contexto'
                                        ? 'Integração'
                                        : tab === 'operacional'
                                          ? 'Operacional'
                                          : tab === 'conteudo'
                                            ? 'Conteúdo'
                                            : mode === 'internal'
                                              ? 'Números Autorizados'
                                              : 'Escalação'}
                                </TabsTrigger>
                            ),
                        )}
                    </TabsList>
                    <div className="bg-primary/30 h-px w-[60%]" aria-hidden />
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="px-4 pt-4 pb-8 sm:px-8">
                        {/* ── CONTEXTO ── */}
                        <TabsContent value="contexto" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-foreground mb-1 text-lg font-semibold">
                                        Integração
                                    </h3>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Apresente a empresa para sua nova assistente, quem é, sua
                                        cultura e como atende os clientes.
                                    </p>
                                    <textarea
                                        className={TEXTAREA}
                                        rows={10}
                                        maxLength={2000}
                                        value={businessContext}
                                        onChange={e => setBusinessContext(e.target.value)}
                                        placeholder="Ex.: Somos uma clínica de estética especializada em tratamentos faciais e corporais, atendemos de segunda a sábado das 9h às 19h..."
                                    />
                                    <div className="mt-1 flex justify-between">
                                        <span className="text-muted-foreground text-xs">
                                            {businessContext.length}/2000
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    onClick={() => saveBusinessContext(businessContext)}
                                    disabled={saving === 'businessContext'}
                                >
                                    {saving === 'businessContext' && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Salvar integração
                                </Button>
                            </div>
                        </TabsContent>

                        {/* ── OPERACIONAL ── */}
                        <TabsContent value="operacional" className="mt-0">
                            <div className="space-y-8">
                                {/* Agendamento */}
                                <div className="space-y-4">
                                    <h3 className="text-foreground text-lg font-semibold">
                                        Agendamento
                                    </h3>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className={LABEL}>
                                                Antecedência mínima (dias)
                                            </label>
                                            <input
                                                type="number"
                                                min={0}
                                                className={INPUT}
                                                value={minAdvance}
                                                onChange={e =>
                                                    setMinAdvance(Number(e.target.value))
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className={LABEL}>
                                                Antecedência máxima (dias)
                                            </label>
                                            <input
                                                type="number"
                                                min={1}
                                                max={365}
                                                className={INPUT}
                                                value={maxAdvance}
                                                onChange={e =>
                                                    setMaxAdvance(Number(e.target.value))
                                                }
                                            />
                                        </div>
                                    </div>
                                    <Toggle
                                        value={allowReschedule}
                                        onChange={setAllowReschedule}
                                        label="Permitir reagendamento"
                                    />
                                    {allowReschedule && (
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={LABEL}>Máx. reagendamentos</label>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    className={INPUT}
                                                    value={maxReschedules}
                                                    onChange={e =>
                                                        setMaxReschedules(Number(e.target.value))
                                                    }
                                                />
                                            </div>
                                            <div>
                                                <label className={LABEL}>
                                                    Prazo para reagendar (horas)
                                                </label>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    className={INPUT}
                                                    value={rescheduleDeadline}
                                                    onChange={e =>
                                                        setRescheduleDeadline(
                                                            Number(e.target.value),
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <Button
                                        onClick={() =>
                                            saveBooking({
                                                maxAdvanceBookingDays: maxAdvance,
                                                minAdvanceBookingDays: minAdvance,
                                                allowReschedule,
                                                maxReschedules,
                                                rescheduleDeadlineHours: rescheduleDeadline,
                                            })
                                        }
                                        disabled={saving === 'booking'}
                                    >
                                        {saving === 'booking' && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Salvar agendamento
                                    </Button>
                                </div>

                                <div className="border-primary/15 border-t" />

                                {/* Cancelamento */}
                                <div className="space-y-4">
                                    <h3 className="text-foreground text-lg font-semibold">
                                        Cancelamento
                                    </h3>
                                    <Toggle
                                        value={allowCancellation}
                                        onChange={setAllowCancellation}
                                        label="Permitir cancelamento"
                                    />
                                    {allowCancellation && (
                                        <div className="max-w-xs">
                                            <label className={LABEL}>
                                                Prazo mínimo para cancelar (horas)
                                            </label>
                                            <input
                                                type="number"
                                                min={1}
                                                className={INPUT}
                                                value={cancellationDeadline}
                                                onChange={e =>
                                                    setCancellationDeadline(Number(e.target.value))
                                                }
                                            />
                                        </div>
                                    )}
                                    <Button
                                        onClick={() =>
                                            saveCancellation({
                                                allowCancellation,
                                                cancellationDeadlineHours: cancellationDeadline,
                                            })
                                        }
                                        disabled={saving === 'cancellation'}
                                    >
                                        {saving === 'cancellation' && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Salvar cancelamento
                                    </Button>
                                </div>
                            </div>
                        </TabsContent>

                        {/* ── CONTEÚDO ── */}
                        <TabsContent value="conteudo" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <label className={LABEL}>Tópicos proibidos</label>
                                    <p className="text-muted-foreground mb-2 text-xs">
                                        Máx. 30 tópicos, 120 caracteres cada.
                                    </p>
                                    <div className="mb-3 flex flex-wrap gap-2">
                                        {forbiddenTopics.map((t, i) => (
                                            <span
                                                key={t}
                                                className="border-primary/15 bg-muted flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm"
                                            >
                                                {t}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setForbiddenTopics(prev =>
                                                            prev.filter((_, j) => j !== i),
                                                        )
                                                    }
                                                >
                                                    <X className="text-muted-foreground hover:text-foreground h-3.5 w-3.5" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    {forbiddenTopics.length < 30 && (
                                        <div className="flex gap-2">
                                            <input
                                                className={INPUT + ' flex-1'}
                                                maxLength={120}
                                                placeholder="Adicionar tópico proibido…"
                                                value={newTopic}
                                                onChange={e => setNewTopic(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter' && newTopic.trim()) {
                                                        setForbiddenTopics(prev => [
                                                            ...prev,
                                                            newTopic.trim(),
                                                        ]);
                                                        setNewTopic('');
                                                    }
                                                }}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => {
                                                    if (newTopic.trim()) {
                                                        setForbiddenTopics(prev => [
                                                            ...prev,
                                                            newTopic.trim(),
                                                        ]);
                                                        setNewTopic('');
                                                    }
                                                }}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                <Button
                                    onClick={() =>
                                        saveContent({
                                            forbiddenTopics,
                                        })
                                    }
                                    disabled={saving === 'content'}
                                >
                                    {saving === 'content' && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Salvar conteúdo
                                </Button>
                            </div>
                        </TabsContent>

                        {/* ── ESCALAÇÃO / NÚMEROS AUTORIZADOS ── */}
                        <TabsContent value="escalacao" className="mt-0">
                            {mode === 'internal' ? (
                                <NumerosAutorizadosPanel />
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="text-foreground mb-1 text-lg font-semibold">
                                            Configurações de Escalação
                                        </h3>
                                        <p className="text-muted-foreground mb-4 text-sm">
                                            Defina os limites que acionam a escalação para um
                                            responsável humano.
                                        </p>
                                        <div className="space-y-6">
                                            <Toggle
                                                value={legalThreat}
                                                onChange={setLegalThreat}
                                                label="Escalar imediatamente em ameaças legais"
                                            />
                                            <ThresholdSlider
                                                label="Linguagem abusiva"
                                                value={abusiveThreshold}
                                                onChange={setAbusiveThreshold}
                                                description="Número de ocorrências antes de escalar."
                                            />
                                            <ThresholdSlider
                                                label="Fora do assunto (repetido)"
                                                value={offTopicThreshold}
                                                onChange={setOffTopicThreshold}
                                                description="Tentativas fora do escopo antes de escalar."
                                            />
                                            <ThresholdSlider
                                                label="Erros de ferramenta"
                                                value={toolErrorThreshold}
                                                onChange={setToolErrorThreshold}
                                                description="Falhas consecutivas de ferramenta antes de escalar."
                                            />
                                            <ThresholdSlider
                                                label="Frustração alta"
                                                value={frustratedThreshold}
                                                onChange={setFrustratedThreshold}
                                                description="Detecta sinais de alta frustração do cliente."
                                            />
                                            <ThresholdSlider
                                                label="Dados não encontrados"
                                                value={dataNotFoundThreshold}
                                                onChange={setDataNotFoundThreshold}
                                                description="Tentativas sem resultado antes de escalar."
                                            />
                                        </div>
                                    </div>

                                    <div className="border-primary/15 border-t" />

                                    <div>
                                        <label className={LABEL}>Telefones dos responsáveis</label>
                                        <p className="text-muted-foreground mb-2 text-xs">
                                            Serão notificados via WhatsApp ao escalar.
                                        </p>
                                        <div className="mb-3 flex flex-wrap gap-2">
                                            {adminPhones.map((p, i) => (
                                                <span
                                                    key={p}
                                                    className="border-primary/15 bg-muted flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-sm"
                                                >
                                                    {e164ToMasked(p)}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setAdminPhones(prev =>
                                                                prev.filter((_, j) => j !== i),
                                                            )
                                                        }
                                                    >
                                                        <X className="text-muted-foreground hover:text-foreground h-3.5 w-3.5" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <input
                                                className={INPUT + ' flex-1'}
                                                placeholder="(45) 9 8765-4321"
                                                value={newPhone}
                                                onChange={e => {
                                                    const raw = e.target.value.replace(/\D/g, '');
                                                    const local = raw.startsWith('55')
                                                        ? raw.slice(2)
                                                        : raw;
                                                    setNewPhone(applyPhoneMask(local.slice(0, 11)));
                                                }}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter') {
                                                        const e164 = phoneToE164(newPhone);
                                                        if (e164) {
                                                            setAdminPhones(prev => [...prev, e164]);
                                                            setNewPhone('');
                                                        }
                                                    }
                                                }}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                disabled={!phoneToE164(newPhone)}
                                                onClick={() => {
                                                    const e164 = phoneToE164(newPhone);
                                                    if (e164) {
                                                        setAdminPhones(prev => [...prev, e164]);
                                                        setNewPhone('');
                                                    }
                                                }}
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() =>
                                            saveEscalation({
                                                escalateOnLegalThreat: legalThreat,
                                                abusiveLanguageThreshold: abusiveThreshold,
                                                offTopicThreshold,
                                                toolErrorThreshold,
                                                frustratedHighThreshold: frustratedThreshold,
                                                dataNotFoundThreshold,
                                                escalationAdminPhones: adminPhones,
                                            })
                                        }
                                        disabled={saving === 'escalation'}
                                    >
                                        {saving === 'escalation' && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Salvar escalação
                                    </Button>
                                </div>
                            )}
                        </TabsContent>
                    </div>
                </div>
            </Tabs>
        </div>
    );
}
