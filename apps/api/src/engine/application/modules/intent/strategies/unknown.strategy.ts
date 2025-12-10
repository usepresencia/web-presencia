import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class UnknownStrategy implements IntentStrategy {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    matches(_message: string): boolean {
        return true;
    }
    getIntent(): Intent {
        return Intent.UNKNOWN;
    }
}
