export interface Service {
    id: string;
    name: string;
    description?: string;
    durationMinutes: number;
    price: number;
    category?: string;
    isActive: boolean;
    images?: string[]; // URLs or paths to service images
    imageDescription?: string; // AI-generated description of the service images
}
