/**
 * Constantes e labels dos estágios de contato do profissional.
 *
 * @module constants
 * @author agendaflow.com.br
 */
import type { ProfessionalContactStage } from '@/lib/api-client';

export const STAGE_LABELS: Record<ProfessionalContactStage, string> = {
    new: 'Novo',
    engaged: 'Engajado',
    customer: 'Cliente',
    loyal: 'Fiel',
    inactive: 'Inativo',
};
