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
var ConversationWorkflowService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationWorkflowService = void 0;
const intent_interpreter_service_1 = require("../modules/intent/intent.interpreter.service");
const conversation_context_service_1 = require("./conversation.context.service");
const response_generator_service_1 = require("./response.generator.service");
const common_1 = require("@nestjs/common");
let ConversationWorkflowService = ConversationWorkflowService_1 = class ConversationWorkflowService {
    intentInterpreterService;
    contextService;
    responseGenerator;
    logger = new common_1.Logger(ConversationWorkflowService_1.name);
    constructor(intentInterpreterService, contextService, responseGenerator) {
        this.intentInterpreterService = intentInterpreterService;
        this.contextService = contextService;
        this.responseGenerator = responseGenerator;
    }
    async processMessage(clientId, message) {
        if (!clientId?.trim()) {
            throw new common_1.BadRequestException('clientId is required and cannot be empty');
        }
        if (!message?.trim()) {
            throw new common_1.BadRequestException('message is required and cannot be empty');
        }
        const normalizedClientId = clientId.trim();
        const normalizedMessage = message.trim();
        const intent = await this.intentInterpreterService.interpret(normalizedMessage);
        this.logger.debug(`Intent detected: ${intent} for client: ${normalizedClientId}`);
        const context = this.contextService.createContext(normalizedClientId, normalizedMessage, intent);
        const response = await this.responseGenerator.generateResponse(context);
        this.logger.debug(`Response generated for client: ${normalizedClientId}`);
        return {
            clientId: normalizedClientId,
            response,
            intent,
            timestamp: new Date().toISOString(),
        };
    }
};
exports.ConversationWorkflowService = ConversationWorkflowService;
exports.ConversationWorkflowService = ConversationWorkflowService = ConversationWorkflowService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [intent_interpreter_service_1.IntentInterpreterService,
        conversation_context_service_1.ConversationContextService,
        response_generator_service_1.ResponseGeneratorService])
], ConversationWorkflowService);
//# sourceMappingURL=conversation.workflow.service.js.map