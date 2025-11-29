"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostSaleStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class PostSaleStrategy {
    async matches(message) {
        const normalized = this.normalize(message);
        const keywords = [
            'ficou bom',
            'gostou',
            'tudo certo',
            'deu certo',
            'como ficou',
            'ajudou',
            'satisfeito',
            'satisfeita',
            'aprovou',
        ];
        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent() {
        return intent_enum_1.Intent.POST_SALE;
    }
    normalize(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
exports.PostSaleStrategy = PostSaleStrategy;
//# sourceMappingURL=post.sale.strategy.js.map