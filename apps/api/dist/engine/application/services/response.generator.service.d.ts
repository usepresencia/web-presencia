import { ConversationContext } from '@/engine/domain/conversation/conversation.context';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { CalendarService } from '@/engine/infrastructure/integration/calendar/calendar.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { AppointmentService } from './appointment.service';
import { ConversationContextService } from './conversation.context.service';
import { PromptBuilderService } from './prompt.builder.service';
export declare class ResponseGeneratorService {
    private readonly openaiClient;
    private readonly promptBuilderService;
    private readonly conversationContextService;
    private readonly calendarService;
    private readonly appointmentService;
    private readonly dataLoaderService;
    private readonly logger;
    constructor(openaiClient: OpenAIClient, promptBuilderService: PromptBuilderService, conversationContextService: ConversationContextService, calendarService: CalendarService, appointmentService: AppointmentService, dataLoaderService: DataLoaderService);
    generateResponse(context: ConversationContext): Promise<string>;
    private buildMessages;
    private filterAvoidPhrases;
    private getFallbackResponse;
    private registerAssistantMessageSafely;
    private isServiceInquiry;
    private formatCatalog;
}
