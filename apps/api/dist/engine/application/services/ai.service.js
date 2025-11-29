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
var AIService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const intent_enum_1 = require("../modules/intent/intent.enum");
const openai_client_1 = require("../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
let AIService = AIService_1 = class AIService {
    openaiClient;
    logger = new common_1.Logger(AIService_1.name);
    promptConfig;
    constructor(openaiClient) {
        this.openaiClient = openaiClient;
        try {
            const promptPath = (0, path_1.join)(__dirname, '../../data/intent.prompt.json');
            const fileContent = (0, fs_1.readFileSync)(promptPath, 'utf-8');
            this.promptConfig = JSON.parse(fileContent);
        }
        catch (error) {
            throw new Error(`[AIService] Error loading intent prompt config: ${error.message}`);
        }
    }
    async detectIntent(message) {
        try {
            const response = await this.openaiClient.create({
                model: 'gpt-4o-mini',
                input: [
                    {
                        role: 'system',
                        content: this.promptConfig.content,
                    },
                    {
                        role: 'user',
                        content: message,
                    },
                ],
                max_output_tokens: this.promptConfig.maxTokens,
                temperature: this.promptConfig.temperature,
            });
            if (!response?.output?.[0]?.content?.[0]?.text) {
                this.logger.warn('Empty response from OpenAI API');
                return { intent: intent_enum_1.Intent.UNKNOWN, confidence: 0 };
            }
            const intent = this.validateIntent(response.output[0].content[0].text);
            const confidence = intent !== intent_enum_1.Intent.UNKNOWN ? 0.8 : 0.3;
            return { intent, confidence };
        }
        catch (error) {
            this.logger.error(`Error detecting intent: ${error.message}`, error.stack);
            return { intent: intent_enum_1.Intent.UNKNOWN, confidence: 0 };
        }
    }
    validateIntent(text) {
        const cleanText = text.trim().toUpperCase().replace(/\s+/g, ' ');
        const firstLine = cleanText.split('\n')[0].trim();
        const firstWord = firstLine.split(' ')[0];
        const intentValues = Object.values(intent_enum_1.Intent);
        for (const intentValue of intentValues) {
            if (firstWord === intentValue ||
                firstLine === intentValue ||
                cleanText.includes(intentValue)) {
                return intentValue;
            }
        }
        return intent_enum_1.Intent.UNKNOWN;
    }
};
exports.AIService = AIService;
exports.AIService = AIService = AIService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [openai_client_1.OpenAIClient])
], AIService);
//# sourceMappingURL=ai.service.js.map