"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InfoStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class InfoStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'quanto',
            'preco',
            'preço',
            'valor',
            'custa',
            'funciona',
            'endereco',
            'endereço',
            'onde fica',
            'horario de atendimento',
            'que horas',
            'disponivel',
            'disponível',
            'tem vaga',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.INFO;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.InfoStrategy = InfoStrategy;
//# sourceMappingURL=info.strategy.js.map