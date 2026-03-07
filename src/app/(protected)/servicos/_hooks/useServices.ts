/**
 * Hook para carregar e gerenciar serviços profissionais do tenant.
 *
 * @module useServices
 * @author agendaflow.com.br
 */

'use client';

import { professionalApi, type ProfessionalServiceDTO } from '@/lib/api-client';
import { handleError } from '@/lib/errors/handler';
import { useCallback, useEffect, useState } from 'react';

export function useServices(includeInactive: boolean) {
    const [services, setServices] = useState<ProfessionalServiceDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const loadServices = useCallback(async () => {
        try {
            setLoading(true);
            const data = await professionalApi.getMyServices(includeInactive);
            setServices(data);
        } catch (error) {
            handleError(error, { toast: true, message: 'Erro ao carregar serviços' });
        } finally {
            setLoading(false);
        }
    }, [includeInactive]);

    useEffect(() => {
        loadServices();
    }, [loadServices]);

    return { services, loading, loadServices };
}
