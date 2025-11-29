"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmallTalkStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class SmallTalkStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'tudo bem',
            'como voce esta',
            'como você esta',
            'como voce ta',
            'como você ta',
            'como vai',
            'bom demais',
            'que calor',
            'que frio',
            'dia lindo',
            'rs',
            'kk',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.SMALL_TALK;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.SmallTalkStrategy = SmallTalkStrategy;
//# sourceMappingURL=small.talk.strategy.js.map