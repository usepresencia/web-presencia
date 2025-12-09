import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
import { ConversationContextService } from '@/engine/application/services/conversation.context.service';
import { ConversationService } from '@/engine/application/services/conversation.service';
import { ResponseGeneratorService } from '@/engine/application/services/response.generator.service';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';

export interface ConversationResult {
    clientId: string;
    response: string;
    intent: Intent;
    timestamp: string;
}

@Injectable()
export class ConversationWorkflowService {
    private readonly logger = new Logger(ConversationWorkflowService.name);

    constructor(
        private readonly intentInterpreterService: IntentInterpreterService,
        private readonly contextService: ConversationContextService,
        private readonly responseGenerator: ResponseGeneratorService,
        private readonly conversationService: ConversationService,
    ) {}

    async processMessage(clientId: string, message: string): Promise<ConversationResult> {
        this.logger.debug(`Processing message from client: ${clientId}, message: "${message.substring(0, 50)}..."`);
        
        if (!clientId?.trim()) {
            throw new BadRequestException('clientId is required and cannot be empty');
        }

        if (!message?.trim()) {
            throw new BadRequestException('message is required and cannot be empty');
        }

        const normalizedClientId = clientId.trim();
        const normalizedMessage = message.trim();

        // 1. Get or create conversation
        const conversation =
            await this.conversationService.getOrCreateConversation(normalizedClientId);

        // 2. Save user message
        await this.conversationService.addMessage(conversation.id, normalizedMessage, 'user');

        // 3. Check auto-reply status
        if (!conversation.autoReplyEnabled) {
            this.logger.log(
                `Auto-reply disabled for client ${normalizedClientId}. Message saved but not processed by AI.`,
            );
            return {
                clientId: normalizedClientId,
                response: '', // No AI response
                intent: Intent.UNKNOWN,
                timestamp: new Date().toISOString(),
            };
        }

        // 4. Process with AI
        const intent = await this.intentInterpreterService.interpret(normalizedMessage);
        this.logger.debug(`Intent detected: ${intent} for client: ${normalizedClientId}`);

        const context = this.contextService.createContext(
            normalizedClientId,
            normalizedMessage,
            intent,
        );

        const response = await this.responseGenerator.generateResponse(context);
        this.logger.debug(`Response generated for client: ${normalizedClientId}`);

        // 5. Save AI response
        await this.conversationService.addMessage(conversation.id, response, 'assistant', intent);

        return {
            clientId: normalizedClientId,
            response,
            intent,
            timestamp: new Date().toISOString(),
        };
    }
}
