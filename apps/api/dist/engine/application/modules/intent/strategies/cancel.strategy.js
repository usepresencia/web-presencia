"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CancelStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class CancelStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'cancelar',
            'cancela',
            'cancelamento',
            'desmarcar',
            'desmarca',
            'nao vou',
            'não vou',
            'nao irei',
            'não irei',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.CANCEL;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.CancelStrategy = CancelStrategy;
//# sourceMappingURL=cancel.strategy.js.map