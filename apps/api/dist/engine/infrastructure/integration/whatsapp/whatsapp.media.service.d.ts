export declare class WhatsAppMediaService {
    private readonly logger;
    private readonly apiUrl;
    private readonly accessToken;
    constructor();
    downloadMedia(mediaId: string): Promise<Buffer>;
}
