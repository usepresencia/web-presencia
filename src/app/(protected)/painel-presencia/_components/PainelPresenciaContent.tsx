/**
 * Conteúdo principal do painel Presencia com listagem de perfis e formulário de edição.
 *
 * @module PainelPresenciaContent
 * @author presencia.com.br
 */
'use client';

import type { AssistantProfileMode } from '@/api/assistant';
import { cn } from '@/lib/ui/_utils/cn';
import { useState } from 'react';
import { useAssistantProfiles } from '../_hooks/useAssistantProfiles';
import { PROFILE_MODES } from '../_utils/constants';
import { EscalacoesPanel } from './EscalacoesPanel';
import { PainelPresenciaHeader } from './PainelPresenciaHeader';
import { PainelPresenciaSkeleton } from './PainelPresenciaSkeleton';
import { PoliticasPanel } from './PoliticasPanel';
import { ProfileFormTabs } from './ProfileFormTabs';
import { ProfileListSidebar } from './ProfileListSidebar';

type MainSection = 'perfis' | 'politicas' | 'escalacoes';

const SECTIONS: { id: MainSection; label: string }[] = [
    { id: 'perfis', label: 'Perfis' },
    { id: 'politicas', label: 'Políticas' },
    { id: 'escalacoes', label: 'Escalações' },
];

export function PainelPresenciaContent() {
    const [section, setSection] = useState<MainSection>('perfis');
    const [profileMode, setProfileMode] = useState<AssistantProfileMode>('external');

    function handleSetProfileMode(mode: AssistantProfileMode) {
        setProfileMode(mode);
        if (mode === 'internal' && section === 'escalacoes') {
            setSection('perfis');
        }
    }

    const {
        profileList,
        selectedProfileId,
        profile,
        loading,
        loadError,
        loadInitial,
        handleSelectProfile,
        handleSetDefault,
        handleDeleteProfile,
        handleSave,
        updateField,
        updateLinguisticTrait,
        activeTab,
        setActiveTab,
        saving,
        isCreatingNewProfile,
        startCreateMode,
        cancelCreateMode,
        defaultProfileId,
    } = useAssistantProfiles(profileMode);

    const isDefaultProfile =
        !isCreatingNewProfile &&
        selectedProfileId != null &&
        selectedProfileId === defaultProfileId;

    if (loading && !profile && section === 'perfis') {
        return <PainelPresenciaSkeleton />;
    }

    return (
        <div className="bg-muted flex h-full min-h-0 flex-col">
            <PainelPresenciaHeader />

            {/* Seletor de modo */}
            <div className="border-border-light bg-card flex shrink-0 gap-1 border-b px-4 sm:px-6">
                {PROFILE_MODES.map(m => (
                    <button
                        key={m.value}
                        type="button"
                        onClick={() => handleSetProfileMode(m.value)}
                        className={cn(
                            '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                            profileMode === m.value
                                ? 'border-accent text-accent'
                                : 'text-muted-foreground hover:text-foreground border-transparent',
                        )}
                    >
                        {m.label}
                    </button>
                ))}
            </div>

            {/* Seletor de seção */}
            <div className="border-border-light bg-card relative z-10 flex shrink-0 gap-1 border-b px-4 sm:px-6">
                {SECTIONS.filter(s => !(profileMode === 'internal' && s.id === 'escalacoes')).map(
                    s => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => setSection(s.id)}
                            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                                section === s.id
                                    ? 'border-accent text-accent'
                                    : 'text-muted-foreground hover:text-foreground border-transparent'
                            }`}
                        >
                            {s.label}
                        </button>
                    ),
                )}
            </div>

            {/* ── PERFIS ── */}
            {section === 'perfis' && (
                <>
                    {loadError && !profile ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                            <p className="text-muted-foreground text-center">{loadError}</p>
                            <button
                                type="button"
                                onClick={() => loadInitial()}
                                className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                            >
                                Tentar novamente
                            </button>
                        </div>
                    ) : profileList.length === 0 && !loading && !isCreatingNewProfile ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                            <p className="text-muted-foreground text-center">
                                Nenhum perfil disponível.
                            </p>
                            <button
                                type="button"
                                onClick={startCreateMode}
                                className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                            >
                                Criar primeiro perfil
                            </button>
                        </div>
                    ) : profile ? (
                        <div className="relative z-0 flex min-h-0 flex-1 flex-col md:flex-row">
                            <ProfileListSidebar
                                profileList={profileList}
                                selectedProfileId={selectedProfileId}
                                onSelectProfile={handleSelectProfile}
                                onSetDefault={handleSetDefault}
                                onDeleteProfile={handleDeleteProfile}
                                onCreateProfile={startCreateMode}
                            />
                            <div className="flex min-h-0 flex-1 flex-col">
                                <ProfileFormTabs
                                    profile={profile}
                                    updateField={updateField}
                                    updateLinguisticTrait={updateLinguisticTrait}
                                    activeTab={activeTab}
                                    setActiveTab={setActiveTab}
                                    readOnly={isDefaultProfile}
                                    isCreatingNewProfile={isCreatingNewProfile}
                                    onSave={handleSave}
                                    onCancel={cancelCreateMode}
                                    saving={saving}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-1 items-center justify-center">
                            <p className="text-muted-foreground">Erro ao carregar perfil</p>
                        </div>
                    )}
                </>
            )}

            {/* ── POLÍTICAS ── */}
            {section === 'politicas' && (
                <div className="flex min-h-0 flex-1 flex-col">
                    <PoliticasPanel mode={profileMode} />
                </div>
            )}

            {/* ── ESCALAÇÕES ── */}
            {section === 'escalacoes' && (
                <div className="flex min-h-0 flex-1 flex-col">
                    <EscalacoesPanel />
                </div>
            )}
        </div>
    );
}
