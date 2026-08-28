/**
 * Corpo da integração WhatsApp (sem header): apenas painel de detalhe.
 * Para ser usado dentro do container direito de /configuracoes.
 *
 * @module WhatsAppIntegrationBody
 * @author presencia.com.br
 */
'use client';

import { useMetaEmbeddedSignup } from '../_hooks/useMetaEmbeddedSignup';
import { useWhatsAppConnections } from '../_hooks/useWhatsAppConnections';
import { WhatsAppConnectionsSidebar } from './WhatsAppConnectionsSidebar';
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
        resultStatus,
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
    } = useWhatsAppConnections();

    const {
        launch: launchMetaSignup,
        loading: launchLoading,
        error: launchError,
    } = useMetaEmbeddedSignup(handleEmbeddedSignupSuccess);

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
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
            {connections.length > 0 && (
                <WhatsAppConnectionsSidebar
                    connections={connections}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    onSetDefault={handleSetDefault}
                    onDelete={handleDelete}
                    onAddConnection={startAddMode}
                />
            )}
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col overflow-y-auto border border-l-0 shadow-sm">
                <WhatsAppDetailPanel
                    connections={connections}
                    isAddMode={isAddMode}
                    wizardStep={wizardStep}
                    resultStatus={resultStatus}
                    resultMessage={resultMessage}
                    selectedConnection={selectedConnection}
                    onStartAdd={startAddMode}
                    onWizardStep={setWizardStep}
                    onExitAddMode={exitAddMode}
                    onLaunchMetaSignup={launchMetaSignup}
                    launchLoading={launchLoading}
                    launchError={launchError}
                    selectedMethod={selectedMethod}
                    onSelectMethod={setSelectedMethod}
                />
                {connections.length > 0 && !isAddMode && (
                    <>
                        <div className="border-primary/10 mx-4 border-t sm:mx-6" />
                        <WhatsAppTemplatesPanel />
                    </>
                )}
            </div>
        </div>
    );
}
