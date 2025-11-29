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
var ImageComparisonService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageComparisonService = void 0;
const data_loader_service_1 = require("../../infrastructure/data/data-loader.service");
const openai_client_1 = require("../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
let ImageComparisonService = ImageComparisonService_1 = class ImageComparisonService {
    dataLoaderService;
    openAIClient;
    logger = new common_1.Logger(ImageComparisonService_1.name);
    constructor(dataLoaderService, openAIClient) {
        this.dataLoaderService = dataLoaderService;
        this.openAIClient = openAIClient;
    }
    async findSimilarServices(userImageDescription) {
        const services = this.dataLoaderService.getActiveServices();
        const servicesWithImages = services.filter(s => s.imageDescription);
        if (servicesWithImages.length === 0) {
            return [];
        }
        const servicesList = servicesWithImages
            .map(s => `ID: ${s.id}, Name: ${s.name}, Description: ${s.imageDescription}`)
            .join('\n');
        const prompt = `
        User Image Description: "${userImageDescription}"

        Catalog Services:
        ${servicesList}

        Task: Identify the top 3 services from the catalog that are most visually similar to the user's image description.
        Return ONLY a JSON array of Service IDs, e.g., ["service_1", "service_2"].
        If none are similar, return [].
        `;
        try {
            const response = await this.openAIClient.create({
                model: 'gpt-4o',
                input: [{ role: 'user', content: prompt }],
                max_output_tokens: 100,
                temperature: 0.1,
            });
            const content = response.output[0].content[0].text;
            const cleanContent = content
                .replace(/```json/g, '')
                .replace(/```/g, '')
                .trim();
            const serviceIds = JSON.parse(cleanContent);
            return services.filter(s => serviceIds.includes(s.id));
        }
        catch (error) {
            this.logger.error('Failed to compare images', error);
            return [];
        }
    }
};
exports.ImageComparisonService = ImageComparisonService;
exports.ImageComparisonService = ImageComparisonService = ImageComparisonService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_loader_service_1.DataLoaderService,
        openai_client_1.OpenAIClient])
], ImageComparisonService);
//# sourceMappingURL=image.comparison.service.js.map