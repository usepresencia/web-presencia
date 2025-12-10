import { AssistantProfileService } from '@/engine/application/services/assistant-profile.service';
import { Module } from '@nestjs/common';
import { AssistantController } from './assistant.controller';

@Module({
    controllers: [AssistantController],
    providers: [AssistantProfileService],
    exports: [AssistantProfileService],
})
export class AssistantModule {}
