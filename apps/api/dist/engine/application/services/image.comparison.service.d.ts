import { Service } from '@/engine/domain/service/service.entity';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
export declare class ImageComparisonService {
    private readonly dataLoaderService;
    private readonly openAIClient;
    private readonly logger;
    constructor(dataLoaderService: DataLoaderService, openAIClient: OpenAIClient);
    findSimilarServices(userImageDescription: string): Promise<Service[]>;
}
