import { Service } from '@/engine/domain/service/service.entity';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ImageComparisonService {
    private readonly logger = new Logger(ImageComparisonService.name);

    constructor(
        private readonly dataLoaderService: DataLoaderService,
        private readonly openAIClient: OpenAIClient,
    ) {}

    async findSimilarServices(userImageDescription: string): Promise<Service[]> {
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

            const content = response.output[0]?.content[0]?.text;
            if (!content) {
                this.logger.warn('Empty response from OpenAI');
                return [];
            }
            const cleanContent = content
                .replace(/```json/g, '')
                .replace(/```/g, '')
                .trim();
            const serviceIds: string[] = JSON.parse(cleanContent) as string[];

            return services.filter(s => serviceIds.includes(s.id));
        } catch (error) {
            this.logger.error('Failed to compare images', error);
            return [];
        }
    }
}
