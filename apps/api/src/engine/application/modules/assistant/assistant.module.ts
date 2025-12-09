import { AssistantController } from './assistant.controller';
import { AssistantProfileService } from '@/engine/application/services/assistant-profile.service';
import { Module } from '@nestjs/common';

@Module({
    controllers: [AssistantController],
    providers: [AssistantProfileService],
    exports: [AssistantProfileService],
})
export class AssistantModule {}

