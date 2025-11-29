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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntentController = exports.IntentResponseDTO = exports.DetectIntentDTO = void 0;
const intent_interpreter_service_1 = require("./intent.interpreter.service");
const common_1 = require("@nestjs/common");
class DetectIntentDTO {
    message;
}
exports.DetectIntentDTO = DetectIntentDTO;
class IntentResponseDTO {
    message;
    intent;
    timestamp;
}
exports.IntentResponseDTO = IntentResponseDTO;
let IntentController = class IntentController {
    intentInterpreterService;
    constructor(intentInterpreterService) {
        this.intentInterpreterService = intentInterpreterService;
    }
    async detectIntent(dto) {
        if (!dto.message || dto.message.trim().length === 0) {
            throw new common_1.BadRequestException('message is required and cannot be empty');
        }
        const intent = await this.intentInterpreterService.interpret(dto.message.trim());
        return {
            message: dto.message,
            intent: intent,
            timestamp: new Date().toISOString(),
        };
    }
};
exports.IntentController = IntentController;
__decorate([
    (0, common_1.Post)('detect'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [DetectIntentDTO]),
    __metadata("design:returntype", Promise)
], IntentController.prototype, "detectIntent", null);
exports.IntentController = IntentController = __decorate([
    (0, common_1.Controller)('intent'),
    __metadata("design:paramtypes", [intent_interpreter_service_1.IntentInterpreterService])
], IntentController);
//# sourceMappingURL=intent.controller.js.map