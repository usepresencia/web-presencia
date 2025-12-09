import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { AssistantModule } from '@/engine/application/modules/assistant/assistant.module';
import { CalendarAppModule } from '@/engine/application/modules/calendar/calendar.module';
import { ContactsModule } from '@/engine/application/modules/contacts/contacts.module';
import { ConversationModule } from '@/engine/application/modules/conversation/conversation.module';
import { DashboardModule } from '@/engine/application/modules/dashboard/dashboard.module';
import { EventsModule } from '@/engine/application/modules/events/events.module';
import { FollowUpsModule } from '@/engine/application/modules/followups/followups.module';
import { IntentModule } from '@/engine/application/modules/intent/intent.module';
import { WhatsAppModule } from '@/engine/application/modules/whatsapp/whatsapp.module';
import { DataModule } from '@/engine/infrastructure/data/data.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'path';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [join(__dirname, '..', '.env.local'), join(__dirname, '..', '.env')],
            ignoreEnvFile: false,
        }),
        DataModule,
        IntentModule,
        ConversationModule,
        WhatsAppModule,
        DashboardModule,
        EventsModule,
        ContactsModule,
        FollowUpsModule,
        CalendarAppModule,
        AssistantModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
