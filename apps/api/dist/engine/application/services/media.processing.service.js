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
var MediaProcessingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaProcessingService = void 0;
const whatsapp_media_service_1 = require("../../infrastructure/integration/whatsapp/whatsapp.media.service");
const openai_client_1 = require("../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
const crypto = require("crypto");
const sharp = require("sharp");
let MediaProcessingService = MediaProcessingService_1 = class MediaProcessingService {
    whatsappMediaService;
    openAIClient;
    logger = new common_1.Logger(MediaProcessingService_1.name);
    cache = new Map();
    TTL_MS = 1000 * 60 * 60;
    MAX_FILE_SIZE = 10 * 1024 * 1024;
    CLEANUP_INTERVAL_MS = 1000 * 60 * 10;
    constructor(whatsappMediaService, openAIClient) {
        this.whatsappMediaService = whatsappMediaService;
        this.openAIClient = openAIClient;
        this.startCacheCleanup();
    }
    async processUserAudio(mediaId) {
        try {
            const buffer = await this.downloadAndValidateMedia(mediaId);
            const hash = this.computeHash(buffer);
            const cached = this.getFromCache(hash);
            if (cached) {
                this.logger.debug(`Audio cache hit for ${mediaId}`);
                return cached;
            }
            this.logger.log(`Transcribing audio ${mediaId}...`);
            const transcription = await this.openAIClient.transcribeAudio(buffer);
            this.setCache(hash, transcription);
            return transcription;
        }
        catch (error) {
            this.logger.error(`Failed to process audio ${mediaId}: ${error.message}`);
            return this.formatErrorMessage(error);
        }
    }
    async processUserImage(mediaId) {
        try {
            let buffer = await this.downloadAndValidateMedia(mediaId);
            buffer = await sharp(buffer)
                .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer();
            const hash = this.computeHash(buffer);
            const cached = this.getFromCache(hash);
            if (cached) {
                this.logger.debug(`Image cache hit for ${mediaId}`);
                return cached;
            }
            this.logger.log(`Analyzing image ${mediaId}...`);
            const prompt = 'Descreva esta imagem detalhadamente, focando em cabelos, cortes, cores e estilo visual. Se for um corte de cabelo, tente identificar o estilo.';
            const description = await this.openAIClient.analyzeImage(buffer, prompt);
            this.setCache(hash, description);
            return description;
        }
        catch (error) {
            this.logger.error(`Failed to process image ${mediaId}: ${error.message}`);
            return this.formatErrorMessage(error);
        }
    }
    async downloadAndValidateMedia(mediaId) {
        const buffer = await this.whatsappMediaService.downloadMedia(mediaId);
        if (buffer.length > this.MAX_FILE_SIZE) {
            throw new Error(`File size exceeds limit of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`);
        }
        return buffer;
    }
    computeHash(buffer) {
        return crypto.createHash('sha256').update(buffer).digest('hex');
    }
    getFromCache(key) {
        const item = this.cache.get(key);
        if (!item)
            return null;
        if (Date.now() > item.expiresAt) {
            this.cache.delete(key);
            return null;
        }
        return item.value;
    }
    setCache(key, value) {
        this.cache.set(key, {
            value,
            expiresAt: Date.now() + this.TTL_MS,
        });
    }
    startCacheCleanup() {
        setInterval(() => {
            const now = Date.now();
            for (const [key, item] of this.cache.entries()) {
                if (now > item.expiresAt) {
                    this.cache.delete(key);
                }
            }
        }, this.CLEANUP_INTERVAL_MS).unref();
    }
    formatErrorMessage(error) {
        if (error.message.includes('File size exceeds limit')) {
            return '[Erro: Arquivo muito grande. Por favor, envie um arquivo menor que 10MB.]';
        }
        return '[Desculpe, não consegui processar esta mídia. Tente novamente ou envie em outro formato.]';
    }
};
exports.MediaProcessingService = MediaProcessingService;
exports.MediaProcessingService = MediaProcessingService = MediaProcessingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [whatsapp_media_service_1.WhatsAppMediaService,
        openai_client_1.OpenAIClient])
], MediaProcessingService);
//# sourceMappingURL=media.processing.service.js.map