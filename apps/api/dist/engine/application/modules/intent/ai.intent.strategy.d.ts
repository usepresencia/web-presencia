import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';
import { AIService } from '@/engine/application/services/ai.service';
export declare class AIIntentStrategy implements IntentStrategy {
    private readonly ai;
    private readonly threshold;
    private lastIntent;
    constructor(ai: AIService);
    matches(message: string): Promise<boolean>;
    getIntent(): Intent;
}
