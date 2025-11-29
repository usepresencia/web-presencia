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
var CatalogPreprocessorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogPreprocessorService = void 0;
const data_loader_service_1 = require("../../infrastructure/data/data-loader.service");
const openai_client_1 = require("../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
const fs = require("fs");
const path = require("path");
let CatalogPreprocessorService = CatalogPreprocessorService_1 = class CatalogPreprocessorService {
    dataLoaderService;
    openAIClient;
    logger = new common_1.Logger(CatalogPreprocessorService_1.name);
    constructor(dataLoaderService, openAIClient) {
        this.dataLoaderService = dataLoaderService;
        this.openAIClient = openAIClient;
    }
    async onModuleInit() {
        this.preprocessCatalog().catch(err => this.logger.error('Failed to preprocess catalog', err));
    }
    async preprocessCatalog() {
        this.logger.log('Starting catalog pre-processing...');
        const services = this.dataLoaderService.getServices();
        let processedCount = 0;
        let skippedCount = 0;
        let hasUpdates = false;
        for (const service of services) {
            if (service.images && service.images.length > 0) {
                if (service.imageDescription) {
                    this.logger.debug(`Service ${service.name} already has description.`);
                    continue;
                }
                try {
                    const imagePath = service.images[0];
                    let buffer;
                    if (imagePath.startsWith('http')) {
                        this.logger.log(`Downloading image for service ${service.name}: ${imagePath}`);
                        const response = await axios_1.default.get(imagePath, {
                            responseType: 'arraybuffer',
                        });
                        buffer = Buffer.from(response.data);
                    }
                    else {
                        const resolvedPath = path.resolve(process.cwd(), imagePath);
                        if (!fs.existsSync(resolvedPath)) {
                            this.logger.warn(`Image not found for service ${service.name}: ${resolvedPath}`);
                            continue;
                        }
                        buffer = fs.readFileSync(resolvedPath);
                    }
                    this.logger.log(`Analyzing image for service: ${service.name}`);
                    const prompt = `Descreva este serviço de salão de beleza. O nome do serviço é "${service.name}". Foque nos detalhes visuais, estilo e resultado final.`;
                    const description = await this.openAIClient.analyzeImage(buffer, prompt);
                    service.imageDescription = description;
                    processedCount++;
                    hasUpdates = true;
                }
                catch (error) {
                    this.logger.error(`Failed to process image for service ${service.name}: ${error}`);
                }
            }
            else {
                skippedCount++;
            }
        }
        if (hasUpdates) {
            this.logger.log('Saving updated catalog with descriptions...');
            this.dataLoaderService.saveServices(services);
        }
        this.logger.log(`Catalog pre-processing completed. ${processedCount} services updated, ${skippedCount} skipped (no images).`);
    }
};
exports.CatalogPreprocessorService = CatalogPreprocessorService;
exports.CatalogPreprocessorService = CatalogPreprocessorService = CatalogPreprocessorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_loader_service_1.DataLoaderService,
        openai_client_1.OpenAIClient])
], CatalogPreprocessorService);
//# sourceMappingURL=catalog.preprocessor.service.js.map