"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var OpenAIClient_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIClient = void 0;
const common_1 = require("@nestjs/common");
const openai_1 = require("openai");
let OpenAIClient = OpenAIClient_1 = class OpenAIClient {
    logger = new common_1.Logger(OpenAIClient_1.name);
    client;
    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            this.logger.error('OPENAI_API_KEY nao configurada. Configure a variavel de ambiente OPENAI_API_KEY.');
            throw new Error('OPENAI_API_KEY environment variable is not set. Please configure it in your .env file or environment.');
        }
        this.client = new openai_1.default({
            apiKey,
        });
    }
    async create(request) {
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
        }
        catch (err) {
            throw new Error(`[OPENAI] Failed create request: ${err.message}`);
        }
    }
    async transcribeAudio(buffer) {
        try {
            const file = await Promise.resolve().then(() => require('openai/uploads')).then(m => m.toFile(buffer, 'audio.ogg'));
            const response = await this.client.audio.transcriptions.create({
                file: file,
                model: 'whisper-1',
                language: 'pt',
            });
            return response.text;
        }
        catch (err) {
            this.logger.error(`[OPENAI] Failed to transcribe audio: ${err.message}`);
            throw new Error(`Failed to transcribe audio: ${err.message}`);
        }
    }
    async analyzeImage(buffer, prompt) {
        try {
            const base64Image = buffer.toString('base64');
            const dataUrl = `data:image/jpeg;base64,${base64Image}`;
            const response = await this.client.chat.completions.create({
                model: 'gpt-4o',
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: prompt },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: dataUrl,
                                    detail: 'low',
                                },
                            },
                        ],
                    },
                ],
                max_tokens: 300,
            });
            return response.choices[0].message.content || '';
        }
        catch (err) {
            this.logger.error(`[OPENAI] Failed to analyze image: ${err.message}`);
            throw new Error(`Failed to analyze image: ${err.message}`);
        }
    }
};
exports.OpenAIClient = OpenAIClient;
exports.OpenAIClient = OpenAIClient = OpenAIClient_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], OpenAIClient);
//# sourceMappingURL=openai.client.js.map