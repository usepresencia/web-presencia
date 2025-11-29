import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';
import { AIService } from '@/engine/application/services/ai.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AIIntentStrategy implements IntentStrategy {
    private readonly threshold: number = 0.6;
    private lastIntent: Intent = Intent.UNKNOWN;

    constructor(private readonly ai: AIService) {}

    async matches(message: string): Promise<boolean> {
        const result = await this.ai.detectIntent(message);

        if (!result || !result.intent) {
            return false;
        }

        if (result.confidence < this.threshold) {
            return false;
        }

        if (result.intent === Intent.UNKNOWN) {
            return false;
        }

        this.lastIntent = result.intent;
        return true;
    }

    getIntent(): Intent {
        return this.lastIntent;
    }
}
