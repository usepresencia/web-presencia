import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { ConversationModule } from '@/engine/application/modules/conversation/conversation.module';
import { IntentModule } from '@/engine/application/modules/intent/intent.module';
import { WhatsAppModule } from '@/engine/application/modules/whatsapp/whatsapp.module';
import { DataModule } from '@/engine/infrastructure/data/data.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: ['.env', '.env.local'],
            ignoreEnvFile: false,
        }),
        DataModule,
        IntentModule,
        ConversationModule,
        WhatsAppModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
