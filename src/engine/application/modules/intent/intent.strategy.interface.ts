import { Intent } from '@/engine/application/modules/intent/intent.enum';

export interface IntentStrategy {
    matches(message: string): Promise<boolean> | boolean;
    getIntent(): Intent;
}
