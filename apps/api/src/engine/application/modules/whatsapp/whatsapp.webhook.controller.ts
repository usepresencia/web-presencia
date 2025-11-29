import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
import { ImageComparisonService } from '@/engine/application/services/image.comparison.service';
import { MediaProcessingService } from '@/engine/application/services/media.processing.service';
import { WhatsAppClient } from '@/engine/infrastructure/integration/whatsapp/whatsapp.client';
import {
    BadRequestException,
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Logger,
    Post,
    Query,
} from '@nestjs/common';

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
                    profile: { name: string };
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

@Controller('webhook')
export class WhatsAppWebhookController {
    private readonly logger = new Logger(WhatsAppWebhookController.name);
    private readonly processedMessages = new Set<string>();
    private readonly lastMessageContent = new Map<string, number>();

    // Buffer to store fragmented messages: clientId -> { timer, messages }
    private readonly messageBuffers = new Map<
        string,
        {
            timer: NodeJS.Timeout;
            messages: string[];
            lastMessageId: string;
        }
    >();

    constructor(
        private readonly conversationWorkflowService: ConversationWorkflowService,
        private readonly whatsappClient: WhatsAppClient,
        private readonly mediaProcessingService: MediaProcessingService,
        private readonly imageComparisonService: ImageComparisonService,
    ) {}

    @Get()
    verifyWebhook(
        @Query('hub.mode') mode: string,
        @Query('hub.verify_token') token: string,
        @Query('hub.challenge') challenge: string,
    ): string {
        const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

        if (mode === 'subscribe' && token === verifyToken) {
            return challenge;
        }

        throw new BadRequestException('Invalid verification token');
    }

    @Post()
    @HttpCode(HttpStatus.OK)
    async handleWebhook(@Body() payload: WhatsAppWebhookPayload): Promise<void> {
        if (payload.object !== 'whatsapp_business_account') {
            this.logger.debug('Ignored non-whatsapp event');
            return;
        }

        // Process all valid messages before returning HTTP 200
        const promises: Promise<void>[] = [];

        for (const entry of payload.entry) {
            for (const change of entry.changes) {
                // RN-003: Filter event types - only process "messages" field
                if (change.field !== 'messages') {
                    this.logger.debug(`Ignored event type: ${change.field}`);
                    continue;
                }

                const value = change.value;

                // Ignore status updates
                if (value.statuses) {
                    this.logger.debug('Ignored status update event');
                    continue;
                }

                // Process only incoming messages
                if (!value.messages || value.messages.length === 0) {
                    continue;
                }

                for (const message of value.messages) {
                    // RN-001: Only process text messages with content
                    if (this.isValidIncomingMessage(message)) {
                        promises.push(
                            this.processIncomingMessage(value.metadata.phone_number_id, message),
                        );
                    } else {
                        this.logger.debug(`Ignored invalid message: type=${message.type}`);
                    }
                }
            }
        }

        // Wait for all messages to be processed
        await Promise.allSettled(promises);
    }

    /**
     * RN-002: Validate that message is a valid incoming message (text, image, or audio)
     */
    private isValidIncomingMessage(
        message: NonNullable<
            WhatsAppWebhookPayload['entry'][0]['changes'][0]['value']['messages']
        >[0],
    ): boolean {
        // Text messages
        if (message.type === 'text') {
            return !!(message.text?.body && message.text.body.trim().length > 0);
        }

        // Image messages
        if (message.type === 'image') {
            return !!message.image?.id;
        }

        // Audio messages
        if (message.type === 'audio') {
            return !!message.audio?.id;
        }

        return false;
    }

    private isDuplicate(messageId: string): boolean {
        if (this.processedMessages.has(messageId)) {
            return true;
        }
        this.processedMessages.add(messageId);
        setTimeout(() => this.processedMessages.delete(messageId), 10 * 60 * 1000);
        return false;
    }

    private isContentDuplicate(from: string, text: string): boolean {
        const contentKey = `${from}:${text}`;
        const now = Date.now();
        const lastProcessed = this.lastMessageContent.get(contentKey);

        // If same content from same user within 30 seconds, it's a duplicate
        if (lastProcessed && now - lastProcessed < 30000) {
            return true;
        }

        this.lastMessageContent.set(contentKey, now);

        // Cleanup old entries (older than 1 minute)
        setTimeout(() => {
            const current = this.lastMessageContent.get(contentKey);
            if (current === now) {
                this.lastMessageContent.delete(contentKey);
            }
        }, 60000);

        return false;
    }

    private async processIncomingMessage(
        businessPhoneId: string,
        message: {
            from: string;
            id: string;
            type: string;
            text?: { body: string };
            image?: { id: string; caption?: string };
            audio?: { id: string };
        },
    ): Promise<void> {
        // RN-003: Check for duplicates (system level)
        if (this.isDuplicate(message.id)) {
            this.logger.debug(`Duplicate message ignored: ${message.id}`);
            return;
        }

        // RN-001: Don't process messages from the business itself
        if (businessPhoneId && message.from === businessPhoneId) {
            this.logger.debug(`Message from business ignored: ${message.from}`);
            return;
        }

        const from = message.from;
        let text = '';
        let mediaId: string | undefined;

        if (message.type === 'text') {
            text = message.text?.body ?? '';
        } else if (message.type === 'image') {
            mediaId = message.image?.id;
            this.logger.log(`Received image from ${from}: ${mediaId}`);

            try {
                const description = await this.mediaProcessingService.processUserImage(mediaId!);
                text = `[IMAGEM ENVIADA PELO CLIENTE]\nDescrição visual da IA: ${description}`;

                // Find similar services
                const similarServices =
                    await this.imageComparisonService.findSimilarServices(description);
                if (similarServices.length > 0) {
                    const suggestions = similarServices
                        .map(s => `- ${s.name} (R$ ${s.price})`)
                        .join('\n');
                    text += `\n\n[SISTEMA] Serviços do catálogo visualmente similares:\n${suggestions}`;
                }

                if (message.image?.caption) {
                    text += `\nLegenda do cliente: ${message.image.caption}`;
                }
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                this.logger.error(`Error processing image: ${errorMessage}`);
                text = '[Erro ao processar imagem do cliente]';
            }
        } else if (message.type === 'audio') {
            mediaId = message.audio?.id;
            this.logger.log(`Received audio from ${from}: ${mediaId}`);

            try {
                const transcription = await this.mediaProcessingService.processUserAudio(mediaId!);
                text = `[ÁUDIO ENVIADO PELO CLIENTE]\nTranscrição: "${transcription}"`;
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                this.logger.error(`Error processing audio: ${errorMessage}`);
                text = '[Erro ao processar áudio do cliente]';
            }
        }

        // RN-002: Final validation - content must not be empty
        if (!text || text.trim().length === 0) {
            this.logger.debug(`Empty message ignored from ${from}`);
            return;
        }

        // Check for content duplication (same user, same text, short interval)
        // Note: For media, we might want to skip this or check media ID
        if (message.type === 'text' && this.isContentDuplicate(from, text)) {
            this.logger.debug(
                `Duplicate content ignored from ${from}: "${text.substring(0, 20)}..."`,
            );
            return;
        }

        // --- MESSAGE BUFFERING LOGIC ---
        // TODO: Enhance buffering to handle media attachments properly
        // For now, we treat media as immediate messages or buffer them if they have text

        // Get existing buffer or create new one
        const existingBuffer = this.messageBuffers.get(from);

        if (existingBuffer) {
            // Clear existing timer
            clearTimeout(existingBuffer.timer);

            // Add new message to buffer
            existingBuffer.messages.push(text);
            existingBuffer.lastMessageId = message.id;

            this.logger.debug(
                `Buffering message from ${from}. Count: ${existingBuffer.messages.length}`,
            );
        } else {
            // Start new buffer
            this.messageBuffers.set(from, {
                timer: setTimeout(() => {}, 0), // Temporary timer, will be replaced immediately below
                messages: [text],
                lastMessageId: message.id,
            });
            this.logger.debug(`Started new message buffer for ${from}`);
        }

        // Set new timer (Debounce)
        // Wait 10 seconds for more messages before processing
        const buffer = this.messageBuffers.get(from)!;

        buffer.timer = setTimeout(() => {
            // Timer expired: Process the accumulated messages
            const accumulatedText = buffer.messages.join(' ');
            this.messageBuffers.delete(from); // Clear buffer immediately

            void (async () => {
                try {
                    this.logger.log(
                        `Processing buffered messages from ${from} (${buffer.messages.length} msgs): "${accumulatedText.substring(0, 50)}..."`,
                    );

                    // TODO: Pass media information to conversation workflow
                    const response = await this.conversationWorkflowService.processMessage(
                        from,
                        accumulatedText,
                    );

                    await this.whatsappClient.sendMessage(from, response.response);

                    this.logger.log(`Response sent to ${from}`);
                } catch (error: unknown) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                    const errorStack = error instanceof Error ? error.stack : undefined;
                    this.logger.error(
                        `Error processing buffered messages from ${from}: ${errorMessage}`,
                        errorStack,
                    );

                    // Try to notify user about the error
                    try {
                        await this.whatsappClient.sendMessage(
                            from,
                            'Perdão pelo engano. Pode repetir pra mim?',
                        );
                    } catch (notifyError: unknown) {
                        const notifyErrorMessage =
                            notifyError instanceof Error ? notifyError.message : 'Unknown error';
                        this.logger.error(
                            `Failed to notify user about error: ${notifyErrorMessage}`,
                        );
                    }
                }
            })();
        }, 10000); // 10 seconds debounce window
    }
}
