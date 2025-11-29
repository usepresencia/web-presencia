"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RescheduleStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class RescheduleStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'remarcar',
            'reagendar',
            'outro dia',
            'mudar horario',
            'trocar horario',
            'adiar',
            'antecipar',
            'alterar horario',
            'passar para',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.RESCHEDULE;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.RescheduleStrategy = RescheduleStrategy;
//# sourceMappingURL=reschedule.strategy.js.map