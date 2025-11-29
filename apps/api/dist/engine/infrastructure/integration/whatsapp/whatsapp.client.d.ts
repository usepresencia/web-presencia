import { OnModuleInit } from '@nestjs/common';
export declare class WhatsAppClient implements OnModuleInit {
    private readonly logger;
    private readonly apiUrl;
    private readonly phoneNumberId;
    private readonly accessToken;
    private readonly isTestEnvironment;
    constructor();
    onModuleInit(): void;
    sendMessage(to: string, message: string): Promise<void>;
    sendTyping(to: string, durationMs: number): Promise<void>;
}
