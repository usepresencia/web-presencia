import { WhatsAppMediaService } from '@/engine/infrastructure/integration/whatsapp/whatsapp.media.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import * as sharp from 'sharp';

interface CacheItem {
    value: string;
    expiresAt: number;
}

@Injectable()
export class MediaProcessingService {
    private readonly logger = new Logger(MediaProcessingService.name);
    private readonly cache = new Map<string, CacheItem>();
    private readonly TTL_MS = 1000 * 60 * 60; // 1 hour TTL
    private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private readonly CLEANUP_INTERVAL_MS = 1000 * 60 * 10; // 10 minutes

    constructor(
        private readonly whatsappMediaService: WhatsAppMediaService,
        private readonly openAIClient: OpenAIClient,
    ) {
        this.startCacheCleanup();
    }

    async processUserAudio(mediaId: string): Promise<string> {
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
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`Failed to process audio ${mediaId}: ${errorMessage}`);
            return this.formatErrorMessage(error);
        }
    }

    async processUserImage(mediaId: string): Promise<string> {
        try {
            let buffer = await this.downloadAndValidateMedia(mediaId);

            // Resize image if too large (simple check by length, but sharp handles it better)
            // Always resize to max width 1024 to save tokens and processing time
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
            const prompt =
                'Descreva esta imagem detalhadamente, focando em cabelos, cortes, cores e estilo visual. Se for um corte de cabelo, tente identificar o estilo.';
            const description = await this.openAIClient.analyzeImage(buffer, prompt);

            this.setCache(hash, description);
            return description;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`Failed to process image ${mediaId}: ${errorMessage}`);
            return this.formatErrorMessage(error);
        }
    }

    private async downloadAndValidateMedia(mediaId: string): Promise<Buffer> {
        const buffer = await this.whatsappMediaService.downloadMedia(mediaId);
        if (buffer.length > this.MAX_FILE_SIZE) {
            throw new Error(`File size exceeds limit of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`);
        }
        return buffer;
    }

    private computeHash(buffer: Buffer): string {
        return crypto.createHash('sha256').update(buffer).digest('hex');
    }

    private getFromCache(key: string): string | null {
        const item = this.cache.get(key);
        if (!item) return null;
        if (Date.now() > item.expiresAt) {
            this.cache.delete(key);
            return null;
        }
        return item.value;
    }

    private setCache(key: string, value: string): void {
        this.cache.set(key, {
            value,
            expiresAt: Date.now() + this.TTL_MS,
        });
    }

    private startCacheCleanup() {
        setInterval(() => {
            const now = Date.now();
            for (const [key, item] of this.cache.entries()) {
                if (now > item.expiresAt) {
                    this.cache.delete(key);
                }
            }
        }, this.CLEANUP_INTERVAL_MS).unref(); // unref to not prevent app exit
    }

    private formatErrorMessage(error: unknown): string {
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('File size exceeds limit')) {
            return '[Erro: Arquivo muito grande. Por favor, envie um arquivo menor que 10MB.]';
        }
        return '[Desculpe, não consegui processar esta mídia. Tente novamente ou envie em outro formato.]';
    }
}
