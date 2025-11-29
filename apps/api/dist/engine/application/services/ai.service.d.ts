import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
export interface IntentPromptConfig {
    content: string;
    maxTokens: number;
    temperature: number;
}
export interface AIResponse {
    intent: Intent;
    confidence: number;
}
export declare class AIService {
    private readonly openaiClient;
    private readonly logger;
    private readonly promptConfig;
    constructor(openaiClient: OpenAIClient);
    detectIntent(message: string): Promise<AIResponse>;
    private validateIntent;
}
