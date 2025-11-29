import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentInterpreterService } from '@/engine/application/modules/intent/intent.interpreter.service';
export declare class DetectIntentDTO {
    message: string;
}
export declare class IntentResponseDTO {
    message: string;
    intent: Intent;
    timestamp: string;
}
export declare class IntentController {
    private readonly intentInterpreterService;
    constructor(intentInterpreterService: IntentInterpreterService);
    detectIntent(dto: DetectIntentDTO): Promise<IntentResponseDTO>;
}
