"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowUpStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class FollowUpStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'lembrando',
            'lembrete',
            'confirmar presenca',
            'confirmar presença',
            'so lembrando',
            'só lembrando',
            'passando para confirmar',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.FOLLOW_UP;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.FollowUpStrategy = FollowUpStrategy;
//# sourceMappingURL=follow.up.strategy.js.map