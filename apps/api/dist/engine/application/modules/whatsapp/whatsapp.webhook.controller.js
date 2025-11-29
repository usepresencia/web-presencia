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
var WhatsAppWebhookController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppWebhookController = void 0;
const conversation_workflow_service_1 = require("../../services/conversation.workflow.service");
const image_comparison_service_1 = require("../../services/image.comparison.service");
const media_processing_service_1 = require("../../services/media.processing.service");
const whatsapp_client_1 = require("../../../infrastructure/integration/whatsapp/whatsapp.client");
const common_1 = require("@nestjs/common");
let WhatsAppWebhookController = WhatsAppWebhookController_1 = class WhatsAppWebhookController {
    conversationWorkflowService;
    whatsappClient;
    mediaProcessingService;
    imageComparisonService;
    logger = new common_1.Logger(WhatsAppWebhookController_1.name);
    processedMessages = new Set();
    lastMessageContent = new Map();
    messageBuffers = new Map();
    constructor(conversationWorkflowService, whatsappClient, mediaProcessingService, imageComparisonService) {
        this.conversationWorkflowService = conversationWorkflowService;
        this.whatsappClient = whatsappClient;
        this.mediaProcessingService = mediaProcessingService;
        this.imageComparisonService = imageComparisonService;
    }
    verifyWebhook(mode, token, challenge) {
        const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
        if (mode === 'subscribe' && token === verifyToken) {
            return challenge;
        }
        throw new common_1.BadRequestException('Invalid verification token');
    }
    async handleWebhook(payload) {
        if (payload.object !== 'whatsapp_business_account') {
            this.logger.debug('Ignored non-whatsapp event');
            return;
        }
        const promises = [];
        for (const entry of payload.entry) {
            for (const change of entry.changes) {
                if (change.field !== 'messages') {
                    this.logger.debug(`Ignored event type: ${change.field}`);
                    continue;
                }
                const value = change.value;
                if (value.statuses) {
                    this.logger.debug('Ignored status update event');
                    continue;
                }
                if (!value.messages || value.messages.length === 0) {
                    continue;
                }
                for (const message of value.messages) {
                    if (this.isValidIncomingMessage(message)) {
                        promises.push(this.processIncomingMessage(value.metadata.phone_number_id, message));
                    }
                    else {
                        this.logger.debug(`Ignored invalid message: type=${message.type}`);
                    }
                }
            }
        }
        await Promise.allSettled(promises);
    }
    isValidIncomingMessage(message) {
        if (message.type === 'text') {
            return !!(message.text && message.text.body && message.text.body.trim().length > 0);
        }
        if (message.type === 'image') {
            return !!(message.image && message.image.id);
        }
        if (message.type === 'audio') {
            return !!(message.audio && message.audio.id);
        }
        return false;
    }
    isDuplicate(messageId) {
        if (this.processedMessages.has(messageId)) {
            return true;
        }
        this.processedMessages.add(messageId);
        setTimeout(() => this.processedMessages.delete(messageId), 10 * 60 * 1000);
        return false;
    }
    isContentDuplicate(from, text) {
        const contentKey = `${from}:${text}`;
        const now = Date.now();
        const lastProcessed = this.lastMessageContent.get(contentKey);
        if (lastProcessed && now - lastProcessed < 30000) {
            return true;
        }
        this.lastMessageContent.set(contentKey, now);
        setTimeout(() => {
            const current = this.lastMessageContent.get(contentKey);
            if (current === now) {
                this.lastMessageContent.delete(contentKey);
            }
        }, 60000);
        return false;
    }
    async processIncomingMessage(businessPhoneId, message) {
        if (this.isDuplicate(message.id)) {
            this.logger.debug(`Duplicate message ignored: ${message.id}`);
            return;
        }
        if (businessPhoneId && message.from === businessPhoneId) {
            this.logger.debug(`Message from business ignored: ${message.from}`);
            return;
        }
        const from = message.from;
        let text = '';
        let mediaId;
        if (message.type === 'text') {
            text = message.text?.body ?? '';
        }
        else if (message.type === 'image') {
            mediaId = message.image?.id;
            this.logger.log(`Received image from ${from}: ${mediaId}`);
            try {
                const description = await this.mediaProcessingService.processUserImage(mediaId);
                text = `[IMAGEM ENVIADA PELO CLIENTE]\nDescrição visual da IA: ${description}`;
                const similarServices = await this.imageComparisonService.findSimilarServices(description);
                if (similarServices.length > 0) {
                    const suggestions = similarServices
                        .map(s => `- ${s.name} (R$ ${s.price})`)
                        .join('\n');
                    text += `\n\n[SISTEMA] Serviços do catálogo visualmente similares:\n${suggestions}`;
                }
                if (message.image?.caption) {
                    text += `\nLegenda do cliente: ${message.image.caption}`;
                }
            }
            catch (error) {
                this.logger.error(`Error processing image: ${error}`);
                text = '[Erro ao processar imagem do cliente]';
            }
        }
        else if (message.type === 'audio') {
            mediaId = message.audio?.id;
            this.logger.log(`Received audio from ${from}: ${mediaId}`);
            try {
                const transcription = await this.mediaProcessingService.processUserAudio(mediaId);
                text = `[ÁUDIO ENVIADO PELO CLIENTE]\nTranscrição: "${transcription}"`;
            }
            catch (error) {
                this.logger.error(`Error processing audio: ${error}`);
                text = '[Erro ao processar áudio do cliente]';
            }
        }
        if (!text || text.trim().length === 0) {
            this.logger.debug(`Empty message ignored from ${from}`);
            return;
        }
        if (message.type === 'text' && this.isContentDuplicate(from, text)) {
            this.logger.debug(`Duplicate content ignored from ${from}: "${text.substring(0, 20)}..."`);
            return;
        }
        const existingBuffer = this.messageBuffers.get(from);
        if (existingBuffer) {
            clearTimeout(existingBuffer.timer);
            existingBuffer.messages.push(text);
            existingBuffer.lastMessageId = message.id;
            this.logger.debug(`Buffering message from ${from}. Count: ${existingBuffer.messages.length}`);
        }
        else {
            this.messageBuffers.set(from, {
                timer: null,
                messages: [text],
                lastMessageId: message.id,
            });
            this.logger.debug(`Started new message buffer for ${from}`);
        }
        const buffer = this.messageBuffers.get(from);
        buffer.timer = setTimeout(async () => {
            const accumulatedText = buffer.messages.join(' ');
            this.messageBuffers.delete(from);
            try {
                this.logger.log(`Processing buffered messages from ${from} (${buffer.messages.length} msgs): "${accumulatedText.substring(0, 50)}..."`);
                const response = await this.conversationWorkflowService.processMessage(from, accumulatedText);
                await this.whatsappClient.sendMessage(from, response.response);
                this.logger.log(`Response sent to ${from}`);
            }
            catch (error) {
                this.logger.error(`Error processing buffered messages from ${from}: ${error.message}`, error.stack);
                try {
                    await this.whatsappClient.sendMessage(from, 'Perdão pelo engano. Pode repetir pra mim?');
                }
                catch (notifyError) {
                    this.logger.error(`Failed to notify user about error: ${notifyError.message}`);
                }
            }
        }, 10000);
    }
};
exports.WhatsAppWebhookController = WhatsAppWebhookController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('hub.mode')),
    __param(1, (0, common_1.Query)('hub.verify_token')),
    __param(2, (0, common_1.Query)('hub.challenge')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", String)
], WhatsAppWebhookController.prototype, "verifyWebhook", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WhatsAppWebhookController.prototype, "handleWebhook", null);
exports.WhatsAppWebhookController = WhatsAppWebhookController = WhatsAppWebhookController_1 = __decorate([
    (0, common_1.Controller)('webhook'),
    __metadata("design:paramtypes", [conversation_workflow_service_1.ConversationWorkflowService,
        whatsapp_client_1.WhatsAppClient,
        media_processing_service_1.MediaProcessingService,
        image_comparison_service_1.ImageComparisonService])
], WhatsAppWebhookController);
//# sourceMappingURL=whatsapp.webhook.controller.js.map