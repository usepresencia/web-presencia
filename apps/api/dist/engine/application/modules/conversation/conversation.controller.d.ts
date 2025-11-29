import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
export declare class WhatsAppMessageDTO {
    clientId: string;
    message: string;
}
export declare class WhatsAppResponseDTO {
    clientId: string;
    response: string;
    intent: string;
    timestamp: string;
}
export declare class ConversationController {
    private readonly conversationWorkflow;
    private readonly logger;
    constructor(conversationWorkflow: ConversationWorkflowService);
    handleMessage(dto: WhatsAppMessageDTO): Promise<WhatsAppResponseDTO>;
}
