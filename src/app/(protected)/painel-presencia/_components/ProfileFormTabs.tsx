/**
 * Abas do formulário de perfil do assistente (básico, linguística, intenções, princípios).
 *
 * @module ProfileFormTabs
 * @author presencia.com.br
 */
'use client';

import type { AssistantProfileDTO } from '@/api/assistant';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/lib/ui/tabs';
import { useState } from 'react';
import type { TabId } from '../_hooks/useAssistantProfiles';
import { INTENT_MODE_KEYS, toneOptions } from '../_utils/constants';

interface ProfileFormTabsProps {
    profile: AssistantProfileDTO;
    updateField: <K extends keyof AssistantProfileDTO>(
        field: K,
        value: AssistantProfileDTO[K],
    ) => void;
    updateLinguisticTrait: (
        trait: keyof AssistantProfileDTO['linguisticTraits'],
        value: string[],
    ) => void;
    activeTab: TabId;
    setActiveTab: (tab: TabId) => void;
    /** Quando true (perfil padrão), todos os campos ficam somente leitura. */
    readOnly?: boolean;
    /** Exibe botões Salvar/Cancelar na linha das abas (novo perfil). */
    isCreatingNewProfile?: boolean;
    onSave?: () => void | Promise<void>;
    onCancel?: () => void;
    saving?: boolean;
}

const TABS: { id: TabId; label: string }[] = [
    { id: 'basic', label: 'Básico' },
    { id: 'linguistic', label: 'Linguística' },
    { id: 'intentions', label: 'Intenções' },
    { id: 'principles', label: 'Princípios' },
];

/** Campos editáveis: mesma borda dos cards (border-primary/15). */
const INPUT_EDITABLE =
    'w-full rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-70 disabled:cursor-not-allowed';
const TEXTAREA_EDITABLE =
    'w-full resize-none whitespace-pre-line rounded-lg border border-primary/15 bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-70 disabled:cursor-not-allowed';
/** Campos somente leitura: mesma borda dos cards, fundo muted. */
const INPUT_READONLY =
    'w-full rounded-lg border border-primary/15 bg-muted/50 px-4 py-2.5 text-sm text-foreground cursor-default';
const LABEL_CLASS = 'mb-1.5 block text-sm font-medium text-foreground';

export function ProfileFormTabs({
    profile,
    updateField,
    updateLinguisticTrait,
    activeTab,
    setActiveTab,
    readOnly = false,
    isCreatingNewProfile = false,
    onSave,
    onCancel,
    saving = false,
}: ProfileFormTabsProps) {
    const currentProfile = profile;
    const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
    const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

    const triggerClassName =
        'relative rounded-none border-0 bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground after:absolute after:inset-x-0 after:bottom-0 after:-mb-px after:h-0.5 after:bg-transparent hover:rounded-t-md hover:bg-primary/30 hover:text-foreground data-[state=active]:rounded-t-md data-[state=active]:border-t data-[state=active]:border-primary/30 data-[state=active]:bg-primary/30 data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary';

    return (
        <div className="border-primary/15 bg-card flex min-h-0 w-full flex-1 flex-col border">
            <Tabs
                value={activeTab}
                onValueChange={v => setActiveTab(v as TabId)}
                className="flex min-h-0 w-full flex-1 flex-col"
            >
                <div className="shrink-0 px-4 pt-4 pb-0 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-4">
                        <TabsList className="text-foreground h-auto min-w-0 flex-1 justify-start gap-1 rounded-none bg-transparent px-0 py-0">
                            {TABS.map(tab => (
                                <TabsTrigger
                                    key={tab.id}
                                    value={tab.id}
                                    className={triggerClassName}
                                >
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        {!readOnly && (
                            <div className="flex shrink-0 items-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setConfirmCancelOpen(true)}
                                    disabled={saving}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setConfirmSaveOpen(true)}
                                    disabled={saving}
                                >
                                    {saving ? 'Salvando…' : 'Salvar'}
                                </Button>
                            </div>
                        )}
                    </div>
                    <div className="bg-primary/30 h-px w-[60%]" aria-hidden />
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="px-4 pt-4 pb-8 sm:px-8">
                        <TabsContent value="basic" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <div className="mb-3 flex items-center gap-2">
                                        <svg
                                            className="text-muted-foreground h-5 w-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                            />
                                        </svg>
                                        <h3 className="text-foreground text-lg font-semibold">
                                            Perfil do Assistente
                                        </h3>
                                    </div>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Informações básicas de identidade e tom de comunicação
                                    </p>

                                    <div className="space-y-4">
                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Nome do Assistente *
                                            </label>
                                            <input
                                                type="text"
                                                value={currentProfile.name}
                                                onChange={e => updateField('name', e.target.value)}
                                                placeholder="Ex.: Maria, Dr. Silva ou Assistente Comercial"
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : INPUT_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <label className="text-foreground text-sm font-medium">
                                                Perfil ativo
                                            </label>
                                            <button
                                                type="button"
                                                disabled={readOnly}
                                                onClick={() =>
                                                    updateField(
                                                        'isActive',
                                                        profile.isActive !== false ? false : true,
                                                    )
                                                }
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${
                                                    profile.isActive !== false
                                                        ? 'bg-accent'
                                                        : 'bg-muted'
                                                }`}
                                            >
                                                <span
                                                    className={`bg-card inline-block h-4 w-4 transform rounded-full transition-transform ${
                                                        profile.isActive !== false
                                                            ? 'translate-x-6'
                                                            : 'translate-x-1'
                                                    }`}
                                                />
                                            </button>
                                            <span className="text-muted-foreground text-sm">
                                                {profile.isActive !== false ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Tom de Comunicação *
                                            </label>
                                            {readOnly ? (
                                                <div className={INPUT_READONLY}>
                                                    {toneOptions.find(
                                                        o => o.value === currentProfile.tone,
                                                    )?.label ?? currentProfile.tone}
                                                </div>
                                            ) : (
                                                <DropdownMenu
                                                    triggerSize="default"
                                                    triggerClassName={`${INPUT_EDITABLE} font-normal`}
                                                    options={toneOptions.map(opt => ({
                                                        label: opt.label,
                                                        onClick: () =>
                                                            updateField(
                                                                'tone',
                                                                opt.value as AssistantProfileDTO['tone'],
                                                            ),
                                                    }))}
                                                >
                                                    {toneOptions.find(
                                                        o => o.value === currentProfile.tone,
                                                    )?.label ?? currentProfile.tone}
                                                </DropdownMenu>
                                            )}
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>Estilo de Fala</label>
                                            <textarea
                                                value={currentProfile.speakingStyle}
                                                onChange={e =>
                                                    updateField('speakingStyle', e.target.value)
                                                }
                                                placeholder="Ex.: Linguagem clara e objetiva, com empatia e sem jargões"
                                                rows={6}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Background da Persona
                                            </label>
                                            <textarea
                                                value={currentProfile.personaBackground}
                                                onChange={e =>
                                                    updateField('personaBackground', e.target.value)
                                                }
                                                placeholder="Ex.: Especialista em agendamento, trabalha na clínica há 5 anos"
                                                rows={6}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Estratégia de Atendimento
                                            </label>
                                            <textarea
                                                value={currentProfile.salesStrategy}
                                                onChange={e =>
                                                    updateField('salesStrategy', e.target.value)
                                                }
                                                placeholder="Ex.: Foco em benefícios, perguntas abertas e escuta ativa"
                                                rows={6}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="linguistic" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-foreground mb-3 text-lg font-semibold">
                                        Traços Linguísticos
                                    </h3>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Configure padrões de linguagem e comunicação
                                    </p>

                                    <div className="space-y-4">
                                        <div>
                                            <label className={LABEL_CLASS}>Aberturas</label>
                                            <textarea
                                                value={(
                                                    currentProfile.linguisticTraits?.openings ?? []
                                                ).join('\n')}
                                                onChange={e =>
                                                    updateLinguisticTrait(
                                                        'openings',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um item por linha — Olá!, Bom dia!, Boa tarde!"
                                                rows={4}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>Preenchimentos</label>
                                            <textarea
                                                value={(
                                                    currentProfile.linguisticTraits?.fillers ?? []
                                                ).join('\n')}
                                                onChange={e =>
                                                    updateLinguisticTrait(
                                                        'fillers',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um item por linha — Entendi., Deixe-me ver..., Certo."
                                                rows={4}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Marcadores de Empatia
                                            </label>
                                            <textarea
                                                value={(
                                                    currentProfile.linguisticTraits
                                                        ?.empathyMarkers ?? []
                                                ).join('\n')}
                                                onChange={e =>
                                                    updateLinguisticTrait(
                                                        'empathyMarkers',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um item por linha — Imagino como se sente., Que bom que deu certo."
                                                rows={4}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>
                                                Táticas de Esclarecimento
                                            </label>
                                            <textarea
                                                value={(
                                                    currentProfile.linguisticTraits
                                                        ?.clarificationTactics ?? []
                                                ).join('\n')}
                                                onChange={e =>
                                                    updateLinguisticTrait(
                                                        'clarificationTactics',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um item por linha — Pode detalhar?, Assim confirmo melhor."
                                                rows={4}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="intentions" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-foreground mb-3 text-lg font-semibold">
                                        Modos de Intenção
                                    </h3>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Configure o comportamento para cada tipo de intenção
                                    </p>

                                    <div className="space-y-4">
                                        {INTENT_MODE_KEYS.map(({ id, label }) => (
                                            <div key={id}>
                                                <label className={LABEL_CLASS}>{label}</label>
                                                <textarea
                                                    value={(profile.intentModes ?? {})[id] ?? ''}
                                                    onChange={e => {
                                                        const newModes = {
                                                            ...(profile.intentModes ?? {}),
                                                            [id]: e.target.value,
                                                        };
                                                        updateField('intentModes', newModes);
                                                    }}
                                                    placeholder={`Ex.: Como o assistente deve agir em situações de ${label}`}
                                                    rows={3}
                                                    readOnly={readOnly}
                                                    className={
                                                        readOnly
                                                            ? INPUT_READONLY
                                                            : TEXTAREA_EDITABLE
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="principles" className="mt-0">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-foreground mb-3 text-lg font-semibold">
                                        Princípios e Regras
                                    </h3>
                                    <p className="text-muted-foreground mb-4 text-sm">
                                        Defina os princípios que o assistente deve seguir
                                    </p>

                                    <div className="space-y-4">
                                        <div>
                                            <label className={LABEL_CLASS}>Princípios</label>
                                            <textarea
                                                value={(currentProfile.principles ?? []).join('\n')}
                                                onChange={e =>
                                                    updateField(
                                                        'principles',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um por linha — Sempre confirmar data e hora., Tratar com respeito."
                                                rows={8}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={LABEL_CLASS}>Evitar Sempre</label>
                                            <textarea
                                                value={(currentProfile.avoid ?? []).join('\n')}
                                                onChange={e =>
                                                    updateField(
                                                        'avoid',
                                                        e.target.value
                                                            .split('\n')
                                                            .filter(l => l.trim()),
                                                    )
                                                }
                                                placeholder="Ex.: Um por linha — Nunca inventar preços., Evitar gírias."
                                                rows={4}
                                                readOnly={readOnly}
                                                className={
                                                    readOnly ? INPUT_READONLY : TEXTAREA_EDITABLE
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                    </div>
                </div>
            </Tabs>

            <ConfirmationDialog
                open={confirmSaveOpen}
                onOpenChange={setConfirmSaveOpen}
                title="Salvar perfil?"
                description={
                    isCreatingNewProfile
                        ? 'Deseja salvar as alterações e criar este perfil?'
                        : 'Deseja salvar as alterações neste perfil?'
                }
                confirmLabel="Salvar"
                cancelLabel="Cancelar"
                onConfirm={() => onSave?.()}
            />
            <ConfirmationDialog
                open={confirmCancelOpen}
                onOpenChange={setConfirmCancelOpen}
                title="Descartar alterações?"
                description={
                    isCreatingNewProfile
                        ? 'As alterações do novo perfil serão descartadas. Deseja continuar?'
                        : 'As alterações não salvas neste perfil serão descartadas. Deseja continuar?'
                }
                confirmLabel="Descartar"
                cancelLabel="Voltar"
                onConfirm={() => onCancel?.()}
                variant="destructive"
            />
        </div>
    );
}
