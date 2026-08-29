/**
 * Stats de dashboard (conversas hoje, agendamentos, tempo médio de resposta)
 * pro topo do card "WhatsApp conectado". Falha silenciosa: se o endpoint
 * falhar, a linha de stats simplesmente não aparece, sem toast de erro —
 * é um complemento visual, não um dado crítico do fluxo de conexão.
 *
 * @module useWhatsAppDashboardStats
 * @author presencia.com.br
 */
'use client';

import { getWhatsAppDashboardStatsAction } from '@/actions/whatsapp';
import type { WhatsAppDashboardStats } from '@/api/whatsapp';
import { useEffect, useState } from 'react';

export function useWhatsAppDashboardStats() {
    const [stats, setStats] = useState<WhatsAppDashboardStats | null>(null);

    useEffect(() => {
        let cancelled = false;
        getWhatsAppDashboardStatsAction()
            .then(data => {
                if (!cancelled) setStats(data);
            })
            .catch(() => {
                // Falha silenciosa — ver docstring do módulo.
            });
        return () => {
            cancelled = true;
        };
    }, []);

    return stats;
}
