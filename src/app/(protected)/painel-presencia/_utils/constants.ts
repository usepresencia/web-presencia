/**
 * Constantes e utilitários do painel Presencia (perfis, intenções, tons).
 *
 * @module constants
 * @author presencia.com.br
 */
import type { AssistantProfileDTO, AssistantProfileMode } from '@/api/assistant';

export const PROFILE_MODES: { value: AssistantProfileMode; label: string }[] = [
    { value: 'external', label: 'Presencia' },
    { value: 'internal', label: 'Minha Secretária' },
];

const defaultLinguisticTraits: AssistantProfileDTO['linguisticTraits'] = {
    openings: [],
    fillers: [],
    empathyMarkers: [],
    clarificationTactics: [],
};

/** Garante que o perfil retornado pela API tenha todos os campos aninhados definidos. */
export function normalizeProfile(
    data: Partial<AssistantProfileDTO> | null,
): AssistantProfileDTO | null {
    if (!data) return null;
    return {
        ...defaultProfilePayload,
        ...data,
        linguisticTraits: {
            ...defaultLinguisticTraits,
            ...data.linguisticTraits,
        },
        intentModes: data.intentModes ?? {},
        toneAdjustmentsByIntent: data.toneAdjustmentsByIntent ?? {},
        avoid: Array.isArray(data.avoid) ? data.avoid : [],
        principles: Array.isArray(data.principles) ? data.principles : [],
    };
}

/** Lista de intenções exibidas na aba Intenções; sempre mostra um input por item. */
export const INTENT_MODE_KEYS: { id: string; label: string }[] = [
    { id: 'greeting', label: 'Saudação' },
    { id: 'booking', label: 'Agendamento' },
    { id: 'reschedule', label: 'Reagendamento' },
    { id: 'cancel', label: 'Cancelamento' },
    { id: 'confirmation', label: 'Confirmação' },
    { id: 'info', label: 'Informações' },
    { id: 'farewell', label: 'Despedida' },
    { id: 'unknown', label: 'Não identificada' },
];

export const toneOptions = [
    { value: 'Elegant_Warmth', label: 'Elegância Calorosa' },
    { value: 'Charismatic', label: 'Carismático' },
    { value: 'friendly', label: 'Amigável' },
    { value: 'warm', label: 'Caloroso' },
    { value: 'professional', label: 'Profissional e Acolhedor' },
    { value: 'direct', label: 'Direto' },
] as const;

export const defaultProfilePayload: AssistantProfileDTO = {
    name: '',
    isActive: true,
    tone: 'friendly',
    speakingStyle: '',
    toneAdjustmentsByIntent: {},
    intentModes: {},
    salesStrategy: '',
    linguisticTraits: {
        openings: [],
        fillers: [],
        empathyMarkers: [],
        clarificationTactics: [],
    },
    avoid: [],
    principles: [],
    personaBackground: '',
};
