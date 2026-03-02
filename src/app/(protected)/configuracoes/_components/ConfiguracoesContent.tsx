/**
 * Conteúdo principal da página de configurações: header, sidebar e painel de detalhe.
 *
 * @module ConfiguracoesContent
 * @author agendaflow.com.br
 */

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConfiguracoesDetailPanel } from './ConfiguracoesDetailPanel';
import {
    ConfiguracoesSidebar,
    type ConfiguracoesSectionId,
} from './ConfiguracoesSidebar';

export function ConfiguracoesContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sectionFromUrl = searchParams.get('section') as ConfiguracoesSectionId | null;
    const validSection =
        sectionFromUrl === 'whatsapp' || sectionFromUrl === 'calendar' || sectionFromUrl === 'notificacoes'
            ? sectionFromUrl
            : null;
    const [selectedId, setSelectedId] = useState<ConfiguracoesSectionId | null>(
        validSection ?? 'whatsapp',
    );

    useEffect(() => {
        if (validSection) {
            setSelectedId(validSection);
        }
    }, [validSection]);

    const handleSelectSection = (id: ConfiguracoesSectionId) => {
        setSelectedId(id);
        router.replace(`/configuracoes?section=${id}`, { scroll: false });
    };

    return (
        <div className="flex h-full flex-col bg-muted">
            <div className="relative z-20 border-b border-border-light bg-card px-4 py-4 shadow-sm sm:px-8 sm:py-6">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-foreground">
                        Configurações
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Gerencie suas integrações com os serviços do Presencia
                    </p>
                </div>
            </div>

            <div className="relative z-0 flex min-h-0 flex-1 flex-col md:flex-row">
                <div className="relative z-0 flex-shrink-0">
                    <ConfiguracoesSidebar
                        selectedId={selectedId}
                        onSelect={handleSelectSection}
                    />
                </div>
                <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                    <ConfiguracoesDetailPanel sectionId={selectedId} />
                </div>
            </div>
        </div>
    );
}
