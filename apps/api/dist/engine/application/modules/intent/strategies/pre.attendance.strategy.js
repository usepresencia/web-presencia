"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreAttendanceStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class PreAttendanceStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'agendar',
            'marcar',
            'horario',
            'horário',
            'agenda',
            'tem vaga',
            'quero horario',
            'quero marcar',
            'preciso marcar',
            'reservar',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.PRE_ATTENDANCE;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.PreAttendanceStrategy = PreAttendanceStrategy;
//# sourceMappingURL=pre.attendance.strategy.js.map