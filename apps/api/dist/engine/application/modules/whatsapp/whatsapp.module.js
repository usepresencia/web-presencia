"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppModule = void 0;
const whatsapp_client_1 = require("../../../infrastructure/integration/whatsapp/whatsapp.client");
const common_1 = require("@nestjs/common");
const conversation_module_1 = require("../conversation/conversation.module");
const whatsapp_webhook_controller_1 = require("./whatsapp.webhook.controller");
const media_processing_service_1 = require("../../services/media.processing.service");
const whatsapp_media_service_1 = require("../../../infrastructure/integration/whatsapp/whatsapp.media.service");
let WhatsAppModule = class WhatsAppModule {
};
exports.WhatsAppModule = WhatsAppModule;
exports.WhatsAppModule = WhatsAppModule = __decorate([
    (0, common_1.Module)({
        imports: [conversation_module_1.ConversationModule],
        controllers: [whatsapp_webhook_controller_1.WhatsAppWebhookController],
        providers: [whatsapp_client_1.WhatsAppClient, whatsapp_media_service_1.WhatsAppMediaService, media_processing_service_1.MediaProcessingService],
        exports: [whatsapp_client_1.WhatsAppClient, whatsapp_media_service_1.WhatsAppMediaService],
    })
], WhatsAppModule);
//# sourceMappingURL=whatsapp.module.js.map