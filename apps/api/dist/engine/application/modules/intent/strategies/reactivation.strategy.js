"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactivationStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class ReactivationStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'voltar ai',
            'voltar a fazer',
            'faz tempo que nao vou',
            'faz tempo que não vou',
            'estava sumida',
            'voltar novamente',
            'retomar',
            'voltar a frequentar',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.REACTIVATION;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.ReactivationStrategy = ReactivationStrategy;
//# sourceMappingURL=reactivation.strategy.js.map