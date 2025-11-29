import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { Injectable } from '@nestjs/common';
import { AIIntentStrategy } from './ai.intent.strategy';
import { IntentStrategy } from './intent.strategy.interface';

@Injectable()
export class IntentInterpreterService {
    constructor(private readonly strategies: IntentStrategy[]) {}

    async interpret(message: string): Promise<Intent> {
        for (const strategy of this.strategies) {
            if (await strategy.matches(message)) {
                if (strategy instanceof AIIntentStrategy) {
                    return strategy.getIntent();
                }
                return strategy.getIntent();
            }
        }

        return Intent.UNKNOWN;
    }
}
