"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecurrenceStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class RecurrenceStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'retorno',
            'proxima vez',
            'próxima vez',
            'quando volto',
            'quando devo voltar',
            'proximo retorno',
            'próximo retorno',
            'manutencao',
            'manutenção',
            'refazer',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.RECURRENCE;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.RecurrenceStrategy = RecurrenceStrategy;
//# sourceMappingURL=recurrence.strategy.js.map