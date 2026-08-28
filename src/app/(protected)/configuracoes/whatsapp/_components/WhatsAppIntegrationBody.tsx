/**
 * Corpo da integração WhatsApp (sem header): apenas painel de detalhe.
 * Para ser usado dentro do container direito de /configuracoes.
 *
 * @module WhatsAppIntegrationBody
 * @author presencia.com.br
 */
'use client';

import { useCallback } from 'react';
import { DEV_SIMULATION_CODE, useMetaEmbeddedSignup } from '../_hooks/useMetaEmbeddedSignup';
import { useWhatsAppConnections } from '../_hooks/useWhatsAppConnections';
import { useWhatsAppDashboardStats } from '../_hooks/useWhatsAppDashboardStats';
import { useWhatsAppTemplates } from '../_hooks/useWhatsAppTemplates';
import { WhatsAppDetailPanel } from './WhatsAppDetailPanel';
import { WhatsAppTemplatesPanel } from './WhatsAppTemplatesPanel';

export function WhatsAppIntegrationBody() {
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
        createTemplate,
        deleteTemplate,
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

    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {connections.length > 0 && !isAddMode && (
                <div className="flex items-center justify-between px-1 pb-3">
                    <div>
                        <h2 className="text-foreground text-xl font-semibold">
                            WhatsApp conectado
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Gerencie seus números e os templates aprovados pela Meta.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={startAddMode}
                        className="bg-primary-gradient text-primary-foreground shrink-0 rounded-full px-4 py-2 text-sm font-semibold shadow-sm hover:opacity-90"
                    >
                        + Adicionar número
                    </button>
                </div>
            )}
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-y-auto border shadow-sm">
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
                />
                {connections.length > 0 && !isAddMode && (
                    <>
                        <div className="border-primary/10 mx-4 border-t sm:mx-6" />
                        <div id="whatsapp-templates-panel">
                            <WhatsAppTemplatesPanel
                                templates={templates}
                                isLoading={templatesLoading}
                                unavailable={templatesUnavailable}
                                creating={templateCreating}
                                deletingId={templateDeletingId}
                                onCreate={createTemplate}
                                onDelete={deleteTemplate}
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
