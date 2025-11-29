import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CatalogPreprocessorService implements OnModuleInit {
    private readonly logger = new Logger(CatalogPreprocessorService.name);

    constructor(
        private readonly dataLoaderService: DataLoaderService,
        private readonly openAIClient: OpenAIClient,
    ) {}

    onModuleInit() {
        // Run asynchronously to not block startup
        void this.preprocessCatalog().catch(err =>
            this.logger.error('Failed to preprocess catalog', err),
        );
    }

    private async preprocessCatalog() {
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
                    // We only process the first image for now
                    const imagePath = service.images[0];

                    let buffer: Buffer;
                    if (imagePath.startsWith('http')) {
                        this.logger.log(
                            `Downloading image for service ${service.name}: ${imagePath}`,
                        );
                        const response = await axios.get(imagePath, {
                            responseType: 'arraybuffer',
                        });
                        buffer = Buffer.from(response.data as ArrayBufferLike);
                    } else {
                        // Resolve path
                        const resolvedPath = path.resolve(process.cwd(), imagePath);
                        if (!fs.existsSync(resolvedPath)) {
                            this.logger.warn(
                                `Image not found for service ${service.name}: ${resolvedPath}`,
                            );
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
                } catch (error: unknown) {
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    this.logger.error(
                        `Failed to process image for service ${service.name}: ${errorMessage}`,
                    );
                }
            } else {
                skippedCount++;
            }
        }

        if (hasUpdates) {
            this.logger.log('Saving updated catalog with descriptions...');
            this.dataLoaderService.saveServices(services);
        }

        this.logger.log(
            `Catalog pre-processing completed. ${processedCount} services updated, ${skippedCount} skipped (no images).`,
        );
    }
}
