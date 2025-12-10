import { Module } from '@nestjs/common';
import { ConversationModule } from '../conversation/conversation.module';
import { ContactsController } from './contacts.controller';

@Module({
    imports: [ConversationModule],
    controllers: [ContactsController],
})
export class ContactsModule {}
