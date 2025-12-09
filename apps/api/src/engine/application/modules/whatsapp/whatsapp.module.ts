import { ConversationService } from '@/engine/application/services/conversation.service';
import { WhatsAppClient } from '@/engine/infrastructure/integration/whatsapp/whatsapp.client';
import { Module, forwardRef } from '@nestjs/common';
import { ConversationModule } from '../conversation/conversation.module';
import { WhatsAppWebhookController } from './whatsapp.webhook.controller';

import { MediaProcessingService } from '@/engine/application/services/media.processing.service';
import { WhatsAppMediaService } from '@/engine/infrastructure/integration/whatsapp/whatsapp.media.service';

@Module({
    imports: [forwardRef(() => ConversationModule)],
    controllers: [WhatsAppWebhookController],
    providers: [WhatsAppClient, WhatsAppMediaService, MediaProcessingService],
    exports: [WhatsAppClient, WhatsAppMediaService],
})
export class WhatsAppModule {}
