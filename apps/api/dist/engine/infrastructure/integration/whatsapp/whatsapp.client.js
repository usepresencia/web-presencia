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
var WhatsAppClient_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppClient = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
let WhatsAppClient = WhatsAppClient_1 = class WhatsAppClient {
    logger = new common_1.Logger(WhatsAppClient_1.name);
    apiUrl = 'https://graph.facebook.com/v21.0';
    phoneNumberId;
    accessToken;
    isTestEnvironment;
    constructor() {
        this.phoneNumberId =
            process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.WHATSAPP_PHONE_ID || '';
        this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN || '';
        this.isTestEnvironment = process.env.NODE_ENV !== 'production';
    }
    onModuleInit() {
        if (!this.phoneNumberId || !this.accessToken) {
            throw new Error('WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN are required. Please configure them in environment variables.');
        }
        this.logger.log(`WhatsApp client initialized successfully (${this.isTestEnvironment ? 'TEST' : 'PRODUCTION'} mode)`);
    }
    async sendMessage(to, message) {
        if (!this.phoneNumberId || !this.accessToken) {
            this.logger.warn('WhatsApp not configured. Message not sent.');
            return;
        }
        try {
            const response = await axios_1.default.post(`${this.apiUrl}/${this.phoneNumberId}/messages`, {
                messaging_product: 'whatsapp',
                to: to,
                type: 'text',
                text: {
                    body: message,
                },
            }, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json',
                },
            });
            this.logger.debug(`Message sent to ${to}: ${response.data.messages[0].id}`);
        }
        catch (error) {
            this.logger.error(`Failed to send WhatsApp message to ${to}: ${error.message}`, error.response?.data);
            throw error;
        }
    }
    async sendTyping(to, durationMs) {
        this.logger.debug(`Typing indicator disabled for Cloud API (would be ${durationMs}ms for ${to})`);
        return;
    }
};
exports.WhatsAppClient = WhatsAppClient;
exports.WhatsAppClient = WhatsAppClient = WhatsAppClient_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WhatsAppClient);
//# sourceMappingURL=whatsapp.client.js.map