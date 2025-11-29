import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { OnModuleInit } from '@nestjs/common';
export declare class CatalogPreprocessorService implements OnModuleInit {
    private readonly dataLoaderService;
    private readonly openAIClient;
    private readonly logger;
    constructor(dataLoaderService: DataLoaderService, openAIClient: OpenAIClient);
    onModuleInit(): Promise<void>;
    private preprocessCatalog;
}
