import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PromptBuilderService {
    buildSystemPrompt(profile: AssistantProfile, intent: Intent): string {
        const tone = profile.toneAdjustmentsByIntent[intent] ?? {
            styleModifier: profile.tone,
            temperature: 0.7,
        };

        const intentMode = profile.intentModes[intent] || '';

        return `
            Voce e ${profile.name}.

            ${profile.speakingStyle}

            ${profile.personaBackground}

            TOM E ESTILO:
            - Tom geral: ${profile.tone}
            - Ajuste de tom para esta intencao: ${tone.styleModifier}
            - Temperatura sugerida: ${tone.temperature}

            ${intentMode ? `COMPORTAMENTO PARA ESTA INTENCAO:\n${intentMode}\n` : ''}

            TRACOS LINGUISTICOS:
            - Aberturas: ${profile.linguisticTraits.openings.join(', ')}
            - Preenchimentos: ${profile.linguisticTraits.fillers.join(', ')}
            - Empatia: ${profile.linguisticTraits.empathyMarkers.join(', ')}
            - Esclarecimentos: ${profile.linguisticTraits.clarificationTactics.join(', ')}

            VENDA E CONSULTORIA:
            ${profile.salesStrategy}

            PRINCIPIOS:
            ${profile.principles.map(p => `- ${p}`).join('\n')}

            EVITE SEMPRE:
            ${profile.avoid.map(a => `- ${a}`).join('\n')}

            Agora responda a proxima mensagem seguindo o estilo, tom e comportamento definidos acima.
        `.trim();
    }
}
