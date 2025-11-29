"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntentInterpreterService = void 0;
const intent_enum_1 = require("./intent.enum");
const common_1 = require("@nestjs/common");
const ai_intent_strategy_1 = require("./ai.intent.strategy");
let IntentInterpreterService = class IntentInterpreterService {
    strategies;
    constructor(strategies) {
        this.strategies = strategies;
    }
    async interpret(message) {
        for (const strategy of this.strategies) {
            if (await strategy.matches(message)) {
                if (strategy instanceof ai_intent_strategy_1.AIIntentStrategy) {
                    return strategy.getIntent();
                }
                return strategy.getIntent();
            }
        }
        return intent_enum_1.Intent.UNKNOWN;
    }
};
exports.IntentInterpreterService = IntentInterpreterService;
exports.IntentInterpreterService = IntentInterpreterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Array])
], IntentInterpreterService);
//# sourceMappingURL=intent.interpreter.service.js.map