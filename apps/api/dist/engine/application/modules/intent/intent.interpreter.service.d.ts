import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from './intent.strategy.interface';
export declare class IntentInterpreterService {
    private readonly strategies;
    constructor(strategies: IntentStrategy[]);
    interpret(message: string): Promise<Intent>;
}
