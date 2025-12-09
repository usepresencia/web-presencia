import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WhatsAppClient implements OnModuleInit {
    private readonly logger = new Logger(WhatsAppClient.name);
    private readonly apiUrl = 'https://graph.facebook.com/v21.0';
    private readonly phoneNumberId: string;
    private readonly accessToken: string;
    private readonly isTestEnvironment: boolean;

    constructor() {
        this.phoneNumberId =
            process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.WHATSAPP_PHONE_ID || '';
        this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN || '';
        this.isTestEnvironment = process.env.NODE_ENV !== 'production';
    }

    onModuleInit() {
        if (!this.phoneNumberId || !this.accessToken) {
            throw new Error(
                'WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN are required. Please configure them in environment variables.',
            );
        }
        this.logger.log(
            `WhatsApp client initialized successfully (${this.isTestEnvironment ? 'TEST' : 'PRODUCTION'} mode)`,
        );
    }

    async sendMessage(to: string, message: string): Promise<string> {
        if (!this.phoneNumberId || !this.accessToken) {
            this.logger.warn('WhatsApp not configured. Message not sent.');
            throw new Error('WhatsApp not configured');
        }

        if (!message || message.trim().length === 0) {
            this.logger.warn(`Attempted to send empty message to ${to}. Message not sent.`);
            throw new Error('Empty message');
        }

        try {
            this.logger.debug(
                `Sending message to ${to} via ${this.apiUrl}/${this.phoneNumberId}/messages`,
            );

            // Timeout de 10 segundos para envio de mensagem
            const response = await Promise.race([
                axios.post(
                    `${this.apiUrl}/${this.phoneNumberId}/messages`,
                    {
                        messaging_product: 'whatsapp',
                        to: to,
                        type: 'text',
                        text: {
                            body: message,
                        },
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${this.accessToken}`,
                            'Content-Type': 'application/json',
                        },
                        timeout: 10000, // 10 segundos
                    },
                ),
                new Promise<never>((_, reject) =>
                    setTimeout(() => reject(new Error('Request timeout')), 10000),
                ),
            ]);

            interface WhatsAppResponse {
                data: {
                    messages: Array<{ id: string }>;
                };
            }
            const typedResponse = response as WhatsAppResponse;
            const messageId = typedResponse.data.messages[0]?.id;
            if (!messageId) {
                throw new Error('Message ID not found in response');
            }
            this.logger.debug(`Message sent to ${to}: ${messageId}`);
            return messageId;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';

            const errorData =
                error && typeof error === 'object' && 'response' in error
                    ? (error as { response?: { data?: unknown } }).response?.data
                    : undefined;

            // Log detalhado do erro
            if (error && typeof error === 'object' && 'response' in error) {
                const httpError = error as { response?: { status?: number; statusText?: string } };
                this.logger.error(
                    `Failed to send WhatsApp message to ${to}: ${errorMessage} (HTTP ${httpError.response?.status} ${httpError.response?.statusText})`,
                    errorData,
                );
            } else {
                this.logger.error(
                    `Failed to send WhatsApp message to ${to}: ${errorMessage}`,
                    errorData,
                );
            }
            throw error;
        }
    }

    /**
     * Typing indicator disabled for WhatsApp Cloud API
     * The Cloud API doesn't support native typing indicators (only Business API On-Premises does)
     * Sending messages with 'typing_indicator' text appears as a visible text message to users
     */
    sendTyping(to: string, durationMs: number): void {
        this.logger.debug(
            `Typing indicator disabled for Cloud API (would be ${durationMs}ms for ${to})`,
        );
        return;
    }
}
