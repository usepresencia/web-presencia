import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WhatsAppMediaService {
    private readonly logger = new Logger(WhatsAppMediaService.name);
    private readonly apiUrl = 'https://graph.facebook.com/v21.0';
    private readonly accessToken: string;

    constructor() {
        this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN || '';
    }

    async downloadMedia(mediaId: string): Promise<Buffer> {
        if (!this.accessToken) {
            throw new Error('WhatsApp access token not configured');
        }

        try {
            // 1. Get Media URL
            const urlResponse = await axios.get(`${this.apiUrl}/${mediaId}`, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                },
            });

            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
            const mediaUrl = urlResponse.data.url;
            if (!mediaUrl) {
                throw new Error(`Failed to get media URL for ID: ${mediaId}`);
            }

            // 2. Download Media Content
            const mediaResponse = await axios.get(mediaUrl as string, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                },
                responseType: 'arraybuffer',
            });

            return Buffer.from(mediaResponse.data);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.logger.error(`Failed to download media ${mediaId}: ${errorMessage}`);
            throw error;
        }
    }
}
