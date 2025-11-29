import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

type ChatMessage = {
    role: 'system' | 'user' | 'assistant';
    content: string;
};

interface ChatCompletionRequest {
    model: string;
    input: ChatMessage[];
    max_output_tokens: number;
    temperature: number;
}

interface ChatCompletionResponse {
    output: Array<{
        content: Array<{ text: string }>;
    }>;
}

@Injectable()
export class OpenAIClient {
    private readonly logger = new Logger(OpenAIClient.name);
    private client: OpenAI;

    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            this.logger.error(
                'OPENAI_API_KEY nao configurada. Configure a variavel de ambiente OPENAI_API_KEY.',
            );
            throw new Error(
                'OPENAI_API_KEY environment variable is not set. Please configure it in your .env file or environment.',
            );
        }

        this.client = new OpenAI({
            apiKey,
        });
    }

    async create(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
        try {
            const result = await this.client.chat.completions.create({
                model: request.model,
                messages: request.input,
                max_tokens: request.max_output_tokens ?? 200,
                temperature: request.temperature ?? 0.7,
            });

            if (!result.choices || result.choices.length === 0) {
                throw new Error('[OPENAI] No choices returned from API');
            }

            const choice = result.choices[0];
            if (!choice.message?.content) {
                throw new Error('[OPENAI] Empty content in response');
            }
            return {
                output: [
                    {
                        content: [{ text: result.choices[0].message.content || '' }],
                    },
                ],
            };
        } catch (err: any) {
            throw new Error(`[OPENAI] Failed create request: ${(err as Error).message}`);
        }
    }

    async transcribeAudio(buffer: Buffer): Promise<string> {
        try {
            // Create a File-like object from buffer for OpenAI API
            // We assume OGG format as it's common for WhatsApp voice notes,
            // but Whisper supports others too.
            const file = await import('openai/uploads').then(m => m.toFile(buffer, 'audio.ogg'));

            const response = await this.client.audio.transcriptions.create({
                file: file,
                model: 'whisper-1',
                language: 'pt', // Force Portuguese for better accuracy
            });

            return response.text;
        } catch (err: any) {
            this.logger.error(`[OPENAI] Failed to transcribe audio: ${(err as Error).message}`);
            throw new Error(`Failed to transcribe audio: ${(err as Error).message}`);
        }
    }

    async analyzeImage(buffer: Buffer, prompt: string): Promise<string> {
        try {
            const base64Image = buffer.toString('base64');
            const dataUrl = `data:image/jpeg;base64,${base64Image}`; // Assuming JPEG/PNG, API is flexible

            const response = await this.client.chat.completions.create({
                model: 'gpt-4o', // Use GPT-4o for vision
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: prompt },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: dataUrl,
                                    detail: 'low', // Use low detail to save tokens, usually enough for general description
                                },
                            },
                        ],
                    },
                ],
                max_tokens: 300,
            });

            return response.choices[0].message.content || '';
        } catch (err: any) {
            this.logger.error(`[OPENAI] Failed to analyze image: ${(err as Error).message}`);
            throw new Error(`Failed to analyze image: ${(err as Error).message}`);
        }
    }
}
