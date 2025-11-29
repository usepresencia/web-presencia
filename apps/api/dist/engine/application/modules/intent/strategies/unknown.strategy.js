"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnknownStrategy = void 0;
const intent_enum_1 = require("../intent.enum");
class UnknownStrategy {
    async matches(message) {
        return true;
    }
    getIntent() {
        return intent_enum_1.Intent.UNKNOWN;
    }
}
exports.UnknownStrategy = UnknownStrategy;
//# sourceMappingURL=unknown.strategy.js.map