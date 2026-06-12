/**
 * Conteúdo principal do painel Presencia com listagem de perfis e formulário de edição.
 *
 * @module PainelPresenciaContent
 * @author agendaflow.com.br
 */
'use client';

import { useAssistantProfiles } from '../_hooks/useAssistantProfiles';
import { PainelPresenciaHeader } from './PainelPresenciaHeader';
import { PainelPresenciaSkeleton } from './PainelPresenciaSkeleton';
import { ProfileFormTabs } from './ProfileFormTabs';
import { ProfileListSidebar } from './ProfileListSidebar';

export function PainelPresenciaContent() {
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
    } = useAssistantProfiles();

    const isDefaultProfile =
        !isCreatingNewProfile &&
        selectedProfileId != null &&
        selectedProfileId === defaultProfileId;

    if (loading && !profile) {
        return <PainelPresenciaSkeleton />;
    }

    if (loadError && !profile) {
        return (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
                <p className="text-muted-foreground text-center">{loadError}</p>
                <button
                    type="button"
                    onClick={() => loadInitial()}
                    className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    if (!profile && profileList.length > 0) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Erro ao carregar perfil</p>
            </div>
        );
    }

    if (profileList.length === 0 && !loading && !isCreatingNewProfile) {
        return (
            <div className="bg-muted flex h-full flex-col">
                <PainelPresenciaHeader />
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                    <p className="text-muted-foreground text-center">Nenhum perfil disponível.</p>
                    <button
                        type="button"
                        onClick={startCreateMode}
                        className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                    >
                        Criar primeiro perfil
                    </button>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Erro ao carregar perfil</p>
            </div>
        );
    }

    return (
        <div className="bg-muted flex h-full min-h-0 flex-col">
            <PainelPresenciaHeader />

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
        </div>
    );
}
