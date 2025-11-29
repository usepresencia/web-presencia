import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
import { ImageComparisonService } from '@/engine/application/services/image.comparison.service';
import { MediaProcessingService } from '@/engine/application/services/media.processing.service';
import { WhatsAppClient } from '@/engine/infrastructure/integration/whatsapp/whatsapp.client';
interface WhatsAppWebhookPayload {
    object: string;
    entry: Array<{
        id: string;
        changes: Array<{
            field: string;
            value: {
                messaging_product: string;
                metadata: {
                    display_phone_number: string;
                    phone_number_id: string;
                };
                contacts?: Array<{
                    profile: {
                        name: string;
                    };
                    wa_id: string;
                }>;
                messages?: Array<{
                    from: string;
                    id: string;
                    timestamp: string;
                    type: string;
                    text?: {
                        body: string;
                    };
                    image?: {
                        id: string;
                        mime_type: string;
                        sha256: string;
                        caption?: string;
                    };
                    audio?: {
                        id: string;
                        mime_type: string;
                        sha256: string;
                        voice: boolean;
                    };
                }>;
                statuses?: Array<{
                    id: string;
                    status: string;
                    timestamp: string;
                    recipient_id: string;
                }>;
            };
        }>;
    }>;
}
export declare class WhatsAppWebhookController {
    private readonly conversationWorkflowService;
    private readonly whatsappClient;
    private readonly mediaProcessingService;
    private readonly imageComparisonService;
    private readonly logger;
    private readonly processedMessages;
    private readonly lastMessageContent;
    private readonly messageBuffers;
    constructor(conversationWorkflowService: ConversationWorkflowService, whatsappClient: WhatsAppClient, mediaProcessingService: MediaProcessingService, imageComparisonService: ImageComparisonService);
    verifyWebhook(mode: string, token: string, challenge: string): string;
    handleWebhook(payload: WhatsAppWebhookPayload): Promise<void>;
    private isValidIncomingMessage;
    private isDuplicate;
    private isContentDuplicate;
    private processIncomingMessage;
}
export {};
