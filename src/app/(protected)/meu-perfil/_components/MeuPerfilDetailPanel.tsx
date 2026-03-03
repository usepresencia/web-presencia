/**
 * Painel direito da página Meu Perfil: métricas Presencia no topo e tabela de avaliações pendentes abaixo.
 *
 * @module MeuPerfilDetailPanel
 * @author agendaflow.com.br
 */
'use client';

import { AvaliacoesPendentesTable } from './AvaliacoesPendentesTable';
import { MeuPerfilMetrics } from './MeuPerfilMetrics';

export function MeuPerfilDetailPanel() {
    return (
        <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col border-l-0 shadow-sm">
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6">
                <MeuPerfilMetrics />
                <div className="flex-1">
                    <AvaliacoesPendentesTable />
                </div>
            </div>
        </div>
    );
}
