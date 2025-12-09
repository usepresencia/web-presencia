import { ConversationService } from '@/engine/application/services/conversation.service';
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
    OnModuleDestroy,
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
export class WhatsAppWebhookController implements OnModuleDestroy {
    private readonly logger = new Logger(WhatsAppWebhookController.name);
    private readonly processedMessages = new Set<string>();
    private readonly lastMessageContent = new Map<string, number>();
    private readonly contentDuplicateLocks = new Set<string>(); // Lock para evitar race conditions

    // Buffer to store fragmented messages: clientId -> { timer, messages, processing, contactName }
    private readonly messageBuffers = new Map<
        string,
        {
            timer: NodeJS.Timeout;
            messages: string[];
            lastMessageId: string;
            processing: boolean;
            contactName?: string;
        }
    >();

    // Cleanup interval para prevenir memory leaks
    private readonly cleanupInterval: NodeJS.Timeout;

    constructor(
        private readonly conversationWorkflowService: ConversationWorkflowService,
        private readonly conversationService: ConversationService,
        private readonly whatsappClient: WhatsAppClient,
        private readonly mediaProcessingService: MediaProcessingService,
        private readonly imageComparisonService: ImageComparisonService,
    ) {
        // Limpeza periódica de buffers órfãos (a cada 5 minutos)
        this.cleanupInterval = setInterval(
            () => {
                this.cleanupOrphanedBuffers();
            },
            5 * 60 * 1000,
        );
    }

    onModuleDestroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.logger.log('Cleanup interval stopped');
        }
    }

    /**
     * Limpa buffers órfãos que podem ter ficado presos
     */
    private cleanupOrphanedBuffers(): void {
        const cleanedBuffers: string[] = [];

        for (const [clientId, buffer] of this.messageBuffers.entries()) {
            // Se o buffer não está processando, limpar
            // (buffers em processamento serão limpos automaticamente após conclusão)
            if (!buffer.processing) {
                clearTimeout(buffer.timer);
                this.messageBuffers.delete(clientId);
                cleanedBuffers.push(clientId);
            }
        }

        if (cleanedBuffers.length > 0) {
            this.logger.debug(
                `Cleaned up ${cleanedBuffers.length} orphaned buffer(s): ${cleanedBuffers.join(', ')}`,
            );
        }

        // Limpar processedMessages antigos (mais de 1 hora)
        // Nota: Os timeouts individuais já fazem isso, mas esta é uma segurança extra
        // Se necessário, podemos adicionar lógica aqui para limpar processedMessages muito antigos
    }

    @Get()
    verifyWebhook(
        @Query('hub.mode') mode: string,
        @Query('hub.verify_token') token: string,
        @Query('hub.challenge') challenge: string,
    ): string {
        const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

        if (mode === 'subscribe' && token === verifyToken) {
            this.logger.log(
                `✅ [WEBHOOK GET] Verificação bem-sucedida! Retornando challenge: ${challenge}`,
            );
            return challenge;
        }

        throw new BadRequestException('Invalid verification token');
    }

    @Post()
    @HttpCode(HttpStatus.OK)
    async handleWebhook(@Body() payload: WhatsAppWebhookPayload): Promise<void> {
        // Log mais limpo - apenas informações essenciais
        this.logger.log(
            `[WEBHOOK] Received webhook event: object=${payload?.object}, entries=${payload?.entry?.length || 0}`,
        );

        // Validação robusta do payload
        if (!payload || payload.object !== 'whatsapp_business_account') {
            this.logger.warn(
                `[WEBHOOK] Ignored non-whatsapp event or invalid payload: ${payload?.object}`,
            );
            return;
        }

        if (!payload.entry || !Array.isArray(payload.entry) || payload.entry.length === 0) {
            this.logger.debug('Ignored webhook with no entries');
            return;
        }

        // Process all valid messages before returning HTTP 200
        const promises: Promise<void>[] = [];

        for (const entry of payload.entry) {
            if (!entry.changes || !Array.isArray(entry.changes)) {
                continue;
            }

            for (const change of entry.changes) {
                // RN-003: Filter event types - only process "messages" field
                if (change.field !== 'messages') {
                    this.logger.debug(`Ignored event type: ${change.field}`);
                    continue;
                }

                const value = change.value;

                // Validação de metadata
                if (!value?.metadata?.phone_number_id) {
                    this.logger.warn('Webhook missing phone_number_id in metadata');
                    continue;
                }

                // Process status updates (mensagens enviadas pela IA)
                if (value.statuses && value.statuses.length > 0) {
                    for (const status of value.statuses) {
                        // Quando a mensagem é enviada (sent), já foi salva pelo sendMessage
                        // Mas podemos usar isso para confirmar que foi enviada
                        if (status.status === 'sent' || status.status === 'delivered') {
                            this.logger.debug(
                                `Message ${status.id} status: ${status.status} to ${status.recipient_id}`,
                            );
                        }
                    }
                    // Continuar processando mensagens se houver
                }

                // Process incoming messages
                if (!value.messages || value.messages.length === 0) {
                    continue;
                }

                for (const message of value.messages) {
                    if (!message.from || !message.id) {
                        this.logger.warn('Message missing required fields (from or id)');
                        continue;
                    }

                    // Extrair nome do contato se disponível
                    let contactName: string | undefined;
                    if (value.contacts && value.contacts.length > 0) {
                        const contact = value.contacts.find(c => c.wa_id === message.from);
                        if (contact?.profile?.name) {
                            contactName = contact.profile.name;
                            this.logger.debug(
                                `[WEBHOOK] Contact name found for ${message.from}: ${contactName}`,
                            );
                        }
                    }

                    this.logger.log(
                        `[WEBHOOK] Received message from ${message.from}${contactName ? ` (${contactName})` : ''}, type: ${message.type}, id: ${message.id}`,
                    );

                    // Nota: O WhatsApp não envia mensagens enviadas do número do estabelecimento no webhook
                    // Apenas mensagens INCOMING (do cliente para o estabelecimento) aparecem aqui
                    // Mensagens enviadas pelo estabelecimento são salvas quando sendMessage() é chamado

                    // RN-001: Only process text messages with content
                    if (this.isValidIncomingMessage(message)) {
                        this.logger.log(
                            `[WEBHOOK] Message validated, processing: id=${message.id}, from=${message.from}, type=${message.type}`,
                        );
                        promises.push(
                            this.processIncomingMessage(
                                value.metadata.phone_number_id,
                                message,
                                contactName,
                            ).catch((error: unknown) => {
                                const errorMessage =
                                    error instanceof Error ? error.message : String(error);
                                this.logger.error(
                                    `[WEBHOOK] Error processing message ${message.id}: ${errorMessage}`,
                                );
                                throw error; // Re-throw para Promise.allSettled capturar
                            }),
                        );
                    } else {
                        this.logger.debug(
                            `[WEBHOOK] Ignored invalid message: id=${message.id}, type=${message.type}`,
                        );
                    }
                }
            }
        }

        // Wait for all messages to be processed
        if (promises.length === 0) {
            this.logger.debug(`[WEBHOOK] No messages to process`);
            return;
        }

        this.logger.log(`[WEBHOOK] Processing ${promises.length} message(s)`);
        const results = await Promise.allSettled(promises);

        // Log any failures
        const failures = results.filter(r => r.status === 'rejected');
        if (failures.length > 0) {
            this.logger.error(`[WEBHOOK] ${failures.length} message(s) failed to process:`);
            failures.forEach((result, index) => {
                if (result.status === 'rejected') {
                    this.logger.error(
                        `[WEBHOOK] Failed message ${index}:`,
                        result.reason instanceof Error
                            ? result.reason.message
                            : String(result.reason),
                    );
                }
            });
        }

        const successes = results.filter(r => r.status === 'fulfilled').length;
        this.logger.log(
            `[WEBHOOK] Webhook processing completed: ${successes} succeeded, ${failures.length} failed`,
        );
    }

    private isValidIncomingMessage(
        message: NonNullable<
            WhatsAppWebhookPayload['entry'][0]['changes'][0]['value']['messages']
        >[0],
    ): boolean {
        if (message.type === 'text') {
            return !!(message.text?.body && message.text.body.trim().length > 0);
        }

        if (message.type === 'image') {
            return !!message.image?.id;
        }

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

        // Lock para evitar race condition
        if (this.contentDuplicateLocks.has(contentKey)) {
            return true; // Já está sendo processado
        }

        this.contentDuplicateLocks.add(contentKey);

        try {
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
                this.contentDuplicateLocks.delete(contentKey);
            }, 60000);

            return false;
        } catch (error) {
            this.contentDuplicateLocks.delete(contentKey);
            throw error;
        }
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
        contactName?: string,
    ): Promise<void> {
        // RN-003: Check for duplicates (system level)
        if (this.isDuplicate(message.id)) {
            this.logger.debug(`Duplicate message ignored: ${message.id}`);
            return;
        }

        // Removida validação incorreta de businessPhoneId
        // businessPhoneId é o ID do número de telefone do negócio, não o número do usuário
        // Não há como comparar diretamente com message.from

        const from = message.from;
        let text = '';
        let mediaId: string | undefined;

        this.logger.log(
            `[PROCESS] Processing incoming message from ${from}, type: ${message.type}`,
        );

        if (message.type === 'text') {
            text = message.text?.body ?? '';
            this.logger.log(
                `[PROCESS] Text message content: "${text.substring(0, 100)}${text.length > 100 ? '...' : ''}"`,
            );
        } else if (message.type === 'image') {
            mediaId = message.image?.id;
            this.logger.log(`Received image from ${from}: ${mediaId}`);

            try {
                // Timeout de 15 segundos para processamento de imagem
                const description = await Promise.race([
                    this.mediaProcessingService.processUserImage(mediaId!),
                    new Promise<string>((_, reject) =>
                        setTimeout(() => reject(new Error('Image processing timeout')), 15000),
                    ),
                ]);

                text = `[IMAGEM ENVIADA PELO CLIENTE]\nDescrição visual da IA: ${description}`;

                // Find similar services com timeout
                try {
                    const similarServices = await Promise.race([
                        this.imageComparisonService.findSimilarServices(description),
                        new Promise<
                            Awaited<
                                ReturnType<typeof this.imageComparisonService.findSimilarServices>
                            >
                        >((_, reject) =>
                            setTimeout(
                                () => reject(new Error('Service comparison timeout')),
                                10000,
                            ),
                        ),
                    ]);

                    if (similarServices.length > 0) {
                        const suggestions = similarServices
                            .map(s => `- ${s.name} (R$ ${s.price})`)
                            .join('\n');
                        text += `\n\n[SISTEMA] Serviços do catálogo visualmente similares:\n${suggestions}`;
                    }
                } catch (comparisonError) {
                    this.logger.warn(
                        'Service comparison failed or timed out, continuing without suggestions',
                    );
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
                // Timeout de 20 segundos para transcrição de áudio
                const transcription = await Promise.race([
                    this.mediaProcessingService.processUserAudio(mediaId!),
                    new Promise<string>((_, reject) =>
                        setTimeout(() => reject(new Error('Audio processing timeout')), 20000),
                    ),
                ]);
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

        // REMOVIDO: Salvamento duplicado de mensagem
        // A mensagem será salva apenas no ConversationWorkflowService.processMessage
        // Isso evita duplicação e garante consistência

        // --- MESSAGE BUFFERING LOGIC ---
        // Get existing buffer or create new one com lock
        let buffer = this.messageBuffers.get(from);

        if (buffer) {
            // Verificar se já está processando
            if (buffer.processing) {
                this.logger.debug(`Buffer for ${from} is already processing, skipping`);
                return;
            }

            // Clear existing timer
            clearTimeout(buffer.timer);

            // Add new message to buffer
            buffer.messages.push(text);
            buffer.lastMessageId = message.id;
            // Atualizar contactName se fornecido
            if (contactName) {
                buffer.contactName = contactName;
            }

            this.logger.debug(`Buffering message from ${from}. Count: ${buffer.messages.length}`);
        } else {
            // Start new buffer
            buffer = {
                timer: setTimeout(() => {}, 0), // Temporary timer, will be replaced immediately below
                messages: [text],
                lastMessageId: message.id,
                processing: false,
                contactName,
            };
            this.messageBuffers.set(from, buffer);
            this.logger.debug(`Started new message buffer for ${from}`);
        }

        // Set new timer (Debounce)
        // Wait 2 seconds for more messages before processing
        buffer.timer = setTimeout(() => {
            // Verificar se o buffer ainda existe e não está processando
            const currentBuffer = this.messageBuffers.get(from);
            if (!currentBuffer || currentBuffer.processing) {
                return;
            }

            // Marcar como processando
            currentBuffer.processing = true;

            // Timer expired: Process the accumulated messages
            const accumulatedText = currentBuffer.messages.join(' ');
            const bufferContactName = currentBuffer.contactName;
            // Removido: const messageId = currentBuffer.lastMessageId; (não utilizado)
            this.messageBuffers.delete(from); // Clear buffer immediately

            void (async () => {
                try {
                    this.logger.log(
                        `[AI] Processing buffered messages from ${from}${bufferContactName ? ` (${bufferContactName})` : ''} (${currentBuffer.messages.length} msgs): "${accumulatedText.substring(0, 50)}..."`,
                    );

                    // Atualizar nome do contato se disponível
                    if (bufferContactName) {
                        try {
                            const conversation =
                                await this.conversationService.getOrCreateConversation(
                                    from,
                                    bufferContactName,
                                );
                            this.logger.debug(
                                `[WEBHOOK] Contact name updated: ${from} -> ${bufferContactName}`,
                            );
                        } catch (error: unknown) {
                            this.logger.warn(
                                `[WEBHOOK] Failed to update contact name: ${error instanceof Error ? error.message : String(error)}`,
                            );
                        }
                    }

                    // Process with AI - a mensagem será salva aqui pelo workflow
                    this.logger.debug(
                        `[AI] Calling conversationWorkflowService.processMessage for ${from}`,
                    );
                    const response = await Promise.race([
                        this.conversationWorkflowService.processMessage(from, accumulatedText),
                        new Promise<
                            Awaited<
                                ReturnType<typeof this.conversationWorkflowService.processMessage>
                            >
                        >((_, reject) =>
                            setTimeout(() => reject(new Error('AI processing timeout')), 30000),
                        ),
                    ]);

                    this.logger.log(
                        `[AI] Received response from workflow: intent=${response.intent}, hasResponse=${!!response.response}, responseLength=${response.response?.length || 0}`,
                    );

                    // Only send message if there's actual content
                    if (response.response && response.response.trim().length > 0) {
                        this.logger.log(
                            `[AI] Sending response to ${from} (${response.response.length} chars)`,
                        );
                        await this.sendMessageWithRetry(from, response.response, 3);
                        this.logger.log(`[AI] Response successfully sent to ${from}`);
                    } else {
                        this.logger.warn(
                            `[AI] No response generated for ${from} (empty response or auto-reply disabled)`,
                        );
                    }
                } catch (error: unknown) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                    const errorStack = error instanceof Error ? error.stack : undefined;
                    this.logger.error(
                        `[AI] Error processing buffered messages from ${from}: ${errorMessage}`,
                        errorStack,
                    );

                    // Try to notify user about the error
                    try {
                        this.logger.log(`[AI] Attempting to notify user ${from} about error`);
                        await this.sendMessageWithRetry(
                            from,
                            'Perdão pelo engano. Pode repetir pra mim?',
                            2,
                        );
                        this.logger.log(`[AI] Error notification sent to ${from}`);
                    } catch (notifyError: unknown) {
                        const notifyErrorMessage =
                            notifyError instanceof Error ? notifyError.message : 'Unknown error';
                        this.logger.error(
                            `[AI] Failed to notify user about error: ${notifyErrorMessage}`,
                        );
                    }
                }
            })();
        }, 2000); // 2 seconds debounce window
    }

    /**
     * Envia mensagem com retry automático e salva no banco
     */
    private async sendMessageWithRetry(
        to: string,
        message: string,
        maxRetries: number = 3,
    ): Promise<void> {
        let lastError: Error | undefined;
        let messageId: string | undefined;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                messageId = await this.whatsappClient.sendMessage(to, message);

                // REMOVIDO: Salvamento duplicado de mensagem
                // A mensagem já foi salva pelo ConversationWorkflowService.processMessage()
                // antes de chamar sendMessageWithRetry. Não precisamos salvar novamente aqui.
                // Isso evita duplicação de mensagens no banco de dados.

                this.logger.debug(`Message sent successfully to ${to}: ${messageId}`);
                return; // Sucesso
            } catch (error: unknown) {
                lastError = error instanceof Error ? error : new Error(String(error));
                this.logger.warn(
                    `[RETRY] Failed to send message to ${to} (attempt ${attempt}/${maxRetries}): ${lastError.message}`,
                );

                // Aguardar antes de tentar novamente (exponential backoff)
                if (attempt < maxRetries) {
                    const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
        }

        // Todas as tentativas falharam
        throw lastError || new Error('Failed to send message after all retries');
    }
}
