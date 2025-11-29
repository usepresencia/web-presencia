"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FallbackStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class FallbackStrategy {
    async matches(message) {
        return true;
    }
    getIntent() {
        return intent_enum_1.Intent.UNKNOWN;
    }
}
exports.FallbackStrategy = FallbackStrategy;
//# sourceMappingURL=fallback.strategy.js.map