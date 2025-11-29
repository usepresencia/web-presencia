import { WhatsAppMediaService } from '@/engine/infrastructure/integration/whatsapp/whatsapp.media.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
export declare class MediaProcessingService {
    private readonly whatsappMediaService;
    private readonly openAIClient;
    private readonly logger;
    private readonly cache;
    private readonly TTL_MS;
    private readonly MAX_FILE_SIZE;
    private readonly CLEANUP_INTERVAL_MS;
    constructor(whatsappMediaService: WhatsAppMediaService, openAIClient: OpenAIClient);
    processUserAudio(mediaId: string): Promise<string>;
    processUserImage(mediaId: string): Promise<string>;
    private downloadAndValidateMedia;
    private computeHash;
    private getFromCache;
    private setCache;
    private startCacheCleanup;
    private formatErrorMessage;
}
