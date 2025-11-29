"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfirmationStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class ConfirmationStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'confirmo',
            'confirmada',
            'confirmar',
            'sim',
            'vou sim',
            'estarei',
            'ok',
            'certo',
            'pode confirmar',
            'tudo certo',
            'pode ser',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.CONFIRMATION;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.ConfirmationStrategy = ConfirmationStrategy;
//# sourceMappingURL=confirmation.strategy.js.map