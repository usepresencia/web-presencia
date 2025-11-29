import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';
export declare class FallbackStrategy implements IntentStrategy {
    matches(message: string): Promise<boolean>;
    getIntent(): Intent;
}
