import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class UnknownStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        return true;
    }
    getIntent(): Intent {
        return Intent.UNKNOWN;
    }
}
