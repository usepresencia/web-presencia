import { ConversationController } from '@/engine/application/modules/conversation/conversation.controller';
import { IntentModule } from '@/engine/application/modules/intent/intent.module';
import { AppointmentService } from '@/engine/application/services/appointment.service';
import { CatalogPreprocessorService } from '@/engine/application/services/catalog.preprocessor.service';
import { ConversationContextService } from '@/engine/application/services/conversation.context.service';
import { ConversationWorkflowService } from '@/engine/application/services/conversation.workflow.service';
import { DateExtractorService } from '@/engine/application/services/date-extractor.service';
import { ImageComparisonService } from '@/engine/application/services/image.comparison.service';
import { PromptBuilderService } from '@/engine/application/services/prompt.builder.service';
import { ResponseGeneratorService } from '@/engine/application/services/response.generator.service';
import { DataModule } from '@/engine/infrastructure/data/data.module';
import { CalendarModule } from '@/engine/infrastructure/integration/calendar/calendar.module';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Module } from '@nestjs/common';

import { ConversationService } from '@/engine/application/services/conversation.service';
import { forwardRef } from '@nestjs/common';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';

@Module({
    imports: [IntentModule, CalendarModule, DataModule, forwardRef(() => WhatsAppModule)],
    controllers: [ConversationController],
    providers: [
        OpenAIClient,
        PromptBuilderService,
        ResponseGeneratorService,
        ConversationContextService,
        ConversationWorkflowService,
        DateExtractorService,
        AppointmentService,
        CatalogPreprocessorService,
        ImageComparisonService,
        ConversationService,
    ],
    exports: [
        ConversationContextService,
        ResponseGeneratorService,
        ConversationWorkflowService,
        OpenAIClient,
        ImageComparisonService,
        ConversationService,
    ],
})
export class ConversationModule {
    constructor() {
        console.log('ConversationModule initialized');
    }
}
