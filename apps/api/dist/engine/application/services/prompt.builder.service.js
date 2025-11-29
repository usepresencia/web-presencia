"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptBuilderService = void 0;
const common_1 = require("@nestjs/common");
let PromptBuilderService = class PromptBuilderService {
    buildSystemPrompt(profile, intent) {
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
};
exports.PromptBuilderService = PromptBuilderService;
exports.PromptBuilderService = PromptBuilderService = __decorate([
    (0, common_1.Injectable)()
], PromptBuilderService);
//# sourceMappingURL=prompt.builder.service.js.map