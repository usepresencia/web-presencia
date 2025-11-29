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
var ConversationController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationController = exports.WhatsAppResponseDTO = exports.WhatsAppMessageDTO = void 0;
const conversation_workflow_service_1 = require("../../services/conversation.workflow.service");
const common_1 = require("@nestjs/common");
class WhatsAppMessageDTO {
    clientId;
    message;
}
exports.WhatsAppMessageDTO = WhatsAppMessageDTO;
class WhatsAppResponseDTO {
    clientId;
    response;
    intent;
    timestamp;
}
exports.WhatsAppResponseDTO = WhatsAppResponseDTO;
let ConversationController = ConversationController_1 = class ConversationController {
    conversationWorkflow;
    logger = new common_1.Logger(ConversationController_1.name);
    constructor(conversationWorkflow) {
        this.conversationWorkflow = conversationWorkflow;
    }
    async handleMessage(dto) {
        if (!dto.clientId || !dto.clientId.trim()) {
            throw new common_1.BadRequestException('clientId is required and cannot be empty');
        }
        if (!dto.message || !dto.message.trim()) {
            throw new common_1.BadRequestException('message is required and cannot be empty');
        }
        try {
            return await this.conversationWorkflow.processMessage(dto.clientId, dto.message);
        }
        catch (error) {
            this.logger.error(`Error processing message for client ${dto.clientId}: ${error.message}`, error.stack);
            if (error instanceof common_1.BadRequestException || error.status) {
                throw error;
            }
            throw new common_1.InternalServerErrorException('Failed to process message');
        }
    }
};
exports.ConversationController = ConversationController;
__decorate([
    (0, common_1.Post)('message'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [WhatsAppMessageDTO]),
    __metadata("design:returntype", Promise)
], ConversationController.prototype, "handleMessage", null);
exports.ConversationController = ConversationController = ConversationController_1 = __decorate([
    (0, common_1.Controller)('conversation'),
    __metadata("design:paramtypes", [conversation_workflow_service_1.ConversationWorkflowService])
], ConversationController);
//# sourceMappingURL=conversation.controller.js.map