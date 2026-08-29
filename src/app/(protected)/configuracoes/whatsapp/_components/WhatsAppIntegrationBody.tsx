/**
 * Corpo da integração WhatsApp (sem header): apenas painel de detalhe.
 * Para ser usado dentro do container direito de /configuracoes.
 *
 * @module WhatsAppIntegrationBody
 * @author presencia.com.br
 */
'use client';

import type { WhatsAppTemplate } from '@/api/whatsapp';
import { cn } from '@/lib/ui/_utils/cn';
import { FileText, Smartphone } from 'lucide-react';
import { useCallback, useState } from 'react';
import { DEV_SIMULATION_CODE, useMetaEmbeddedSignup } from '../_hooks/useMetaEmbeddedSignup';
import { useWhatsAppConnections } from '../_hooks/useWhatsAppConnections';
import { useWhatsAppDashboardStats } from '../_hooks/useWhatsAppDashboardStats';
import { useWhatsAppTemplates } from '../_hooks/useWhatsAppTemplates';
import { WhatsAppDetailPanel } from './WhatsAppDetailPanel';
import { WhatsAppTemplateModal } from './WhatsAppTemplateModal';
import { WhatsAppTemplatesPanel } from './WhatsAppTemplatesPanel';

type SubTab = 'numbers' | 'templates';

export function WhatsAppIntegrationBody() {
    const [subTab, setSubTab] = useState<SubTab>('numbers');
    const [templateModalOpen, setTemplateModalOpen] = useState(false);
    const [templateModalSource, setTemplateModalSource] = useState<WhatsAppTemplate | null>(null);
    const [templateModalIsEditing, setTemplateModalIsEditing] = useState(false);

    const {
        connections,
        selectedId,
        selectedConnection,
        loading,
        loadError,
        loadInitial,
        isAddMode,
        wizardStep,
        resultMessage,
        setWizardStep,
        startAddMode,
        exitAddMode,
        handleSelect,
        handleSetDefault,
        handleDelete,
        handleEmbeddedSignupSuccess,
        selectedMethod,
        setSelectedMethod,
        refreshing,
        refreshSelected,
    } = useWhatsAppConnections();

    const {
        launch: launchMetaSignup,
        loading: launchLoading,
        error: launchError,
    } = useMetaEmbeddedSignup(handleEmbeddedSignupSuccess);

    const {
        templates,
        isLoading: templatesLoading,
        unavailable: templatesUnavailable,
        creating: templateCreating,
        deletingId: templateDeletingId,
        uploadingMedia: templateUploadingMedia,
        createTemplate,
        updateTemplate,
        deleteTemplate,
        uploadMedia,
        refetch: refetchTemplates,
    } = useWhatsAppTemplates();

    const pausedTemplates = templates.filter(t => t.status === 'PAUSED' || t.status === 'DISABLED');

    const dashboardStats = useWhatsAppDashboardStats();

    // QR Code via Evolution API ainda não tem backend real — a "leitura" é só
    // uma tela de exemplo, e "conectar" reusa o mesmo caminho de fabricação
    // local que o dev bypass da Meta já usa (nunca chama o backend real).
    const simulateEvolutionConnection = useCallback(() => {
        handleEmbeddedSignupSuccess({
            code: DEV_SIMULATION_CODE,
            waba_id: 'evolution-mock-waba',
            phone_number_id: 'evolution-mock-phone',
            connection_type: 'coex',
        });
    }, [handleEmbeddedSignupSuccess]);

    if (loading && connections.length === 0) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
                <div className="flex flex-1 items-center justify-center p-8">
                    <p className="text-muted-foreground">Carregando…</p>
                </div>
            </div>
        );
    }

    if (loadError && connections.length === 0) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-hidden border border-l-0 shadow-sm">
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
            </div>
        );
    }

    const showTabs = connections.length > 0 && !isAddMode;
    // Templates são um recurso da API oficial da Meta — conexões via QR Code
    // (Evolution API) não têm WABA real, então a aba nem faz sentido existir.
    const templatesAvailable = selectedConnection?.connectionType !== 'coex';
    const effectiveSubTab: SubTab = templatesAvailable ? subTab : 'numbers';

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-y-auto border shadow-sm">
                {showTabs && (
                    <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
                        <div>
                            <h2 className="text-foreground text-xl font-semibold">
                                WhatsApp conectado
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Gerencie seus números e os templates aprovados pela Meta.
                            </p>
                        </div>
                        {effectiveSubTab === 'numbers' && (
                            <button
                                type="button"
                                onClick={startAddMode}
                                className="bg-primary-gradient text-primary-foreground shrink-0 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90"
                            >
                                + Adicionar número
                            </button>
                        )}
                        {effectiveSubTab === 'templates' && (
                            <button
                                type="button"
                                onClick={() => {
                                    setTemplateModalSource(null);
                                    setTemplateModalIsEditing(false);
                                    setTemplateModalOpen(true);
                                }}
                                className="bg-primary-gradient text-primary-foreground shrink-0 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90"
                            >
                                + Novo template
                            </button>
                        )}
                    </div>
                )}
                {showTabs && templatesAvailable && (
                    <div className="border-border/60 bg-muted mx-4 mt-4 inline-flex w-fit items-center gap-1 rounded-2xl border p-1 sm:mx-6">
                        {(
                            [
                                { key: 'numbers' as const, label: 'Números', icon: Smartphone },
                                { key: 'templates' as const, label: 'Templates', icon: FileText },
                            ] as const
                        ).map(({ key, label, icon: Icon }) => {
                            const active = effectiveSubTab === key;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => {
                                        setSubTab(key);
                                        if (key === 'templates') refetchTemplates();
                                    }}
                                    className={cn(
                                        'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all',
                                        active
                                            ? 'bg-card text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                    {key === 'templates' && (
                                        <span
                                            className={cn(
                                                'ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                                                active
                                                    ? 'bg-primary/15 text-primary'
                                                    : 'bg-background text-muted-foreground',
                                            )}
                                        >
                                            {templates.length}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
                {(isAddMode || !showTabs || effectiveSubTab === 'numbers') && (
                    <WhatsAppDetailPanel
                        connections={connections}
                        selectedId={selectedId}
                        onSelect={handleSelect}
                        onSetDefault={handleSetDefault}
                        onDelete={handleDelete}
                        onRefresh={refreshSelected}
                        refreshing={refreshing}
                        isAddMode={isAddMode}
                        wizardStep={wizardStep}
                        resultMessage={resultMessage}
                        selectedConnection={selectedConnection}
                        onStartAdd={startAddMode}
                        onWizardStep={setWizardStep}
                        onExitAddMode={exitAddMode}
                        onLaunchMetaSignup={launchMetaSignup}
                        launchLoading={launchLoading}
                        launchError={launchError}
                        onSimulateEvolutionConnection={simulateEvolutionConnection}
                        selectedMethod={selectedMethod}
                        onSelectMethod={setSelectedMethod}
                        pausedTemplates={pausedTemplates}
                        dashboardStats={dashboardStats}
                        onGoToTemplates={() => setSubTab('templates')}
                    />
                )}
                {showTabs && templatesAvailable && effectiveSubTab === 'templates' && (
                    <WhatsAppTemplatesPanel
                        templates={templates}
                        isLoading={templatesLoading}
                        unavailable={templatesUnavailable}
                        deletingId={templateDeletingId}
                        onDelete={deleteTemplate}
                        onDuplicateTemplate={t => {
                            setTemplateModalSource(t);
                            setTemplateModalIsEditing(false);
                            setTemplateModalOpen(true);
                        }}
                        onEditTemplate={t => {
                            setTemplateModalSource(t);
                            setTemplateModalIsEditing(true);
                            setTemplateModalOpen(true);
                        }}
                    />
                )}
            </div>
            <WhatsAppTemplateModal
                key={`${templateModalSource?.id ?? 'new'}-${templateModalIsEditing ? 'edit' : 'dup'}`}
                open={templateModalOpen}
                onClose={() => setTemplateModalOpen(false)}
                sourceTemplate={templateModalSource}
                isEditing={templateModalIsEditing}
                wabaId={selectedConnection?.wabaId ?? ''}
                creating={templateCreating}
                uploadingMedia={templateUploadingMedia}
                onUploadMedia={uploadMedia}
                onCreate={createTemplate}
                onUpdate={updateTemplate}
            />
        </div>
    );
}
