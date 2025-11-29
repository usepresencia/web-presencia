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
var WhatsAppMediaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppMediaService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
let WhatsAppMediaService = WhatsAppMediaService_1 = class WhatsAppMediaService {
    logger = new common_1.Logger(WhatsAppMediaService_1.name);
    apiUrl = 'https://graph.facebook.com/v21.0';
    accessToken;
    constructor() {
        this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN || '';
    }
    async downloadMedia(mediaId) {
        if (!this.accessToken) {
            throw new Error('WhatsApp access token not configured');
        }
        try {
            const urlResponse = await axios_1.default.get(`${this.apiUrl}/${mediaId}`, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                },
            });
            const mediaUrl = urlResponse.data.url;
            if (!mediaUrl) {
                throw new Error(`Failed to get media URL for ID: ${mediaId}`);
            }
            const mediaResponse = await axios_1.default.get(mediaUrl, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                },
                responseType: 'arraybuffer',
            });
            return Buffer.from(mediaResponse.data);
        }
        catch (error) {
            this.logger.error(`Failed to download media ${mediaId}: ${error.message}`);
            throw error;
        }
    }
};
exports.WhatsAppMediaService = WhatsAppMediaService;
exports.WhatsAppMediaService = WhatsAppMediaService = WhatsAppMediaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], WhatsAppMediaService);
//# sourceMappingURL=whatsapp.media.service.js.map