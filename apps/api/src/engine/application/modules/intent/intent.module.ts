import { Module } from '@nestjs/common';

import { AIIntentStrategy } from '@/engine/application/modules/intent/ai.intent.strategy';
import { IntentController } from '@/engine/application/modules/intent/intent.controller';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';
import { CancelStrategy } from '@/engine/application/modules/intent/strategies/cancel.strategy';
import { ConfirmationStrategy } from '@/engine/application/modules/intent/strategies/confirmation.strategy';
import { FollowUpStrategy } from '@/engine/application/modules/intent/strategies/follow.up.strategy';
import { GreetingStrategy } from '@/engine/application/modules/intent/strategies/greeting.strategy';
import { InfoStrategy } from '@/engine/application/modules/intent/strategies/info.strategy';
import { PostSaleStrategy } from '@/engine/application/modules/intent/strategies/post.sale.strategy';
import { PreAttendanceStrategy } from '@/engine/application/modules/intent/strategies/pre.attendance.strategy';
import { ReactivationStrategy } from '@/engine/application/modules/intent/strategies/reactivation.strategy';
import { RecurrenceStrategy } from '@/engine/application/modules/intent/strategies/recurrence.strategy';
import { RescheduleStrategy } from '@/engine/application/modules/intent/strategies/reschedule.strategy';
import { SmallTalkStrategy } from '@/engine/application/modules/intent/strategies/small.talk.strategy';
import { UnknownStrategy } from '@/engine/application/modules/intent/strategies/unknown.strategy';
import { AIService } from '@/engine/application/services/ai.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';

@Module({
    controllers: [IntentController],
    providers: [
        OpenAIClient,
        AIService,
        AIIntentStrategy,

        {
            provide: 'INTENT_STRATEGIES',
            useFactory: (aiStrategy: AIIntentStrategy) => [
                new GreetingStrategy(),
                new ConfirmationStrategy(),
                new RescheduleStrategy(),
                new CancelStrategy(),
                new PreAttendanceStrategy(),
                new InfoStrategy(),
                new FollowUpStrategy(),
                new RecurrenceStrategy(),
                new PostSaleStrategy(),
                new ReactivationStrategy(),
                new SmallTalkStrategy(),
                aiStrategy,
                new UnknownStrategy(),
            ],
            inject: [AIIntentStrategy],
        },

        {
            provide: IntentInterpreterService,
            useFactory: (strategies: IntentStrategy[]) => new IntentInterpreterService(strategies),
            inject: ['INTENT_STRATEGIES'],
        },
    ],
    exports: [IntentInterpreterService],
})
export class IntentModule {}
