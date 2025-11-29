import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { ConfigService } from '@nestjs/config';
import { CalendarEvent, CalendarProvider, TimeSlot } from './calendar.provider.interface';
export declare class CalendarService {
    private configService;
    private dataLoaderService;
    private readonly logger;
    private providers;
    constructor(configService: ConfigService, dataLoaderService: DataLoaderService);
    registerProvider(provider: CalendarProvider): void;
    isAnyProviderAvailable(): Promise<boolean>;
    getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]>;
    private consolidateEvents;
    getAvailability(date: Date, serviceId?: string): Promise<TimeSlot[]>;
    private setTime;
    createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>;
}
