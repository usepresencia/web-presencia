"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GreetingStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class GreetingStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'oi',
            'ola',
            'olá',
            'bom dia',
            'boa tarde',
            'boa noite',
            'oii',
            'e ai',
            'eae',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.GREETING;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.GreetingStrategy = GreetingStrategy;
//# sourceMappingURL=greeting.strategy.js.map