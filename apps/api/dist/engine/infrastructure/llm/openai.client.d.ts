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
        content: Array<{
            text: string;
        }>;
    }>;
}
export declare class OpenAIClient {
    private readonly logger;
    private client;
    constructor();
    create(request: ChatCompletionRequest): Promise<ChatCompletionResponse>;
    transcribeAudio(buffer: Buffer): Promise<string>;
    analyzeImage(buffer: Buffer, prompt: string): Promise<string>;
}
export {};
