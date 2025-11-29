import { ConfigService } from '@nestjs/config';
import { CalendarEvent, CalendarProvider } from '../calendar.provider.interface';
export declare class IOSCalendarProvider implements CalendarProvider {
    private configService;
    private readonly logger;
    private icsUrl;
    name: string;
    constructor(configService: ConfigService);
    isAvailable(): Promise<boolean>;
    canCreateEvents(): boolean;
    getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]>;
    createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>;
    updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;
    deleteEvent(eventId: string): Promise<void>;
}
