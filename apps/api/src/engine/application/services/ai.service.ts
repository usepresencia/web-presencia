import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Injectable, Logger } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';

export interface IntentPromptConfig {
    content: string;
    maxTokens: number;
    temperature: number;
}

export interface AIResponse {
    intent: Intent;
    confidence: number;
}

@Injectable()
export class AIService {
    private readonly logger = new Logger(AIService.name);
    private readonly promptConfig: IntentPromptConfig;

    constructor(private readonly openaiClient: OpenAIClient) {
        try {
            const promptPath = join(__dirname, '../../data/intent.prompt.json');
            const fileContent = readFileSync(promptPath, 'utf-8');
            this.promptConfig = JSON.parse(fileContent) as IntentPromptConfig;
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new Error(`[AIService] Error loading intent prompt config: ${errorMessage}`);
        }
    }

    async detectIntent(message: string): Promise<AIResponse> {
        try {
            const response = await this.openaiClient.create({
                model: 'gpt-4o-mini',
                input: [
                    {
                        role: 'system' as const,
                        content: this.promptConfig.content,
                    },
                    {
                        role: 'user' as const,
                        content: message,
                    },
                ],
                max_output_tokens: this.promptConfig.maxTokens,
                temperature: this.promptConfig.temperature,
            });

            if (!response?.output?.[0]?.content?.[0]?.text) {
                this.logger.warn('Empty response from OpenAI API');
                return { intent: Intent.UNKNOWN, confidence: 0 };
            }

            const intent = this.validateIntent(response.output[0].content[0].text);
            const confidence = intent !== Intent.UNKNOWN ? 0.8 : 0.3;

            return { intent, confidence };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            const errorStack = error instanceof Error ? error.stack : undefined;
            this.logger.error(`Error detecting intent: ${errorMessage}`, errorStack);
            return { intent: Intent.UNKNOWN, confidence: 0 };
        }
    }

    private validateIntent(text: string): Intent {
        const cleanText = text.trim().toUpperCase().replace(/\s+/g, ' ');

        const firstLine = cleanText.split('\n')[0].trim();
        const firstWord = firstLine.split(' ')[0];

        const intentValues = Object.values(Intent) as string[];
        for (const intentValue of intentValues) {
            const intentStr = String(intentValue);
            if (
                firstWord === intentStr ||
                firstLine === intentStr ||
                cleanText.includes(intentStr)
            ) {
                return intentValue as Intent;
            }
        }

        return Intent.UNKNOWN;
    }
}
