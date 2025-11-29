import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
import { ConversationContextService } from '@/engine/application/services/conversation.context.service';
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
    ) {}

    async processMessage(clientId: string, message: string): Promise<ConversationResult> {
        if (!clientId?.trim()) {
            throw new BadRequestException('clientId is required and cannot be empty');
        }

        if (!message?.trim()) {
            throw new BadRequestException('message is required and cannot be empty');
        }

        const normalizedClientId = clientId.trim();
        const normalizedMessage = message.trim();

        const intent = await this.intentInterpreterService.interpret(normalizedMessage);
        this.logger.debug(`Intent detected: ${intent} for client: ${normalizedClientId}`);

        const context = this.contextService.createContext(
            normalizedClientId,
            normalizedMessage,
            intent,
        );

        const response = await this.responseGenerator.generateResponse(context);
        this.logger.debug(`Response generated for client: ${normalizedClientId}`);

        return {
            clientId: normalizedClientId,
            response,
            intent,
            timestamp: new Date().toISOString(),
        };
    }
}
