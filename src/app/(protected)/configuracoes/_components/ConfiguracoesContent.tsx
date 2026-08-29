/**
 * Conteúdo principal da página de configurações: header, sidebar e painel de detalhe.
 *
 * @module ConfiguracoesContent
 * @author presencia.com.br
 */

'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConfiguracoesDetailPanel } from './ConfiguracoesDetailPanel';
import { ConfiguracoesSidebar, type ConfiguracoesSectionId } from './ConfiguracoesSidebar';

export function ConfiguracoesContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sectionFromUrl = searchParams.get('section') as ConfiguracoesSectionId | null;
    const validSection =
        sectionFromUrl === 'whatsapp' ||
        sectionFromUrl === 'calendar' ||
        sectionFromUrl === 'email' ||
        sectionFromUrl === 'notificacoes'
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
        <div className="bg-muted flex h-full flex-col">
            <div className="border-border-light bg-card relative z-20 border-b px-4 py-4 shadow-sm sm:px-8 sm:py-6">
                <div className="min-w-0">
                    <h1 className="text-foreground text-2xl font-bold">Configurações</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Gerencie suas integrações com os serviços do Presencia
                    </p>
                </div>
            </div>

            <div className="relative z-0 flex min-h-0 flex-1 flex-col md:flex-row">
                <div className="relative z-0 shrink-0">
                    <ConfiguracoesSidebar selectedId={selectedId} onSelect={handleSelectSection} />
                </div>
                <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                    <ConfiguracoesDetailPanel sectionId={selectedId} />
                </div>
            </div>
        </div>
    );
}
