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
exports.AIIntentStrategy = void 0;
const intent_enum_1 = require("./intent.enum");
const ai_service_1 = require("../../services/ai.service");
const common_1 = require("@nestjs/common");
let AIIntentStrategy = class AIIntentStrategy {
    ai;
    threshold = 0.6;
    lastIntent = intent_enum_1.Intent.UNKNOWN;
    constructor(ai) {
        this.ai = ai;
    }
    async matches(message) {
        const result = await this.ai.detectIntent(message);
        if (!result || !result.intent) {
            return false;
        }
        if (result.confidence < this.threshold) {
            return false;
        }
        if (result.intent === intent_enum_1.Intent.UNKNOWN) {
            return false;
        }
        this.lastIntent = result.intent;
        return true;
    }
    getIntent() {
        return this.lastIntent;
    }
};
exports.AIIntentStrategy = AIIntentStrategy;
exports.AIIntentStrategy = AIIntentStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_service_1.AIService])
], AIIntentStrategy);
//# sourceMappingURL=ai.intent.strategy.js.map