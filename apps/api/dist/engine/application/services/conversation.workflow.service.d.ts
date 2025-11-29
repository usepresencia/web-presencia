import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
import { ConversationContextService } from '@/engine/application/services/conversation.context.service';
import { ResponseGeneratorService } from '@/engine/application/services/response.generator.service';
export interface ConversationResult {
    clientId: string;
    response: string;
    intent: Intent;
    timestamp: string;
}
export declare class ConversationWorkflowService {
    private readonly intentInterpreterService;
    private readonly contextService;
    private readonly responseGenerator;
    private readonly logger;
    constructor(intentInterpreterService: IntentInterpreterService, contextService: ConversationContextService, responseGenerator: ResponseGeneratorService);
    processMessage(clientId: string, message: string): Promise<ConversationResult>;
}
