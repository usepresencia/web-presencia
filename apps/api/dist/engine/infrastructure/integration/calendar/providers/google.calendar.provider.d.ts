import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CalendarEvent, CalendarProvider } from '../calendar.provider.interface';
export declare class GoogleCalendarProvider implements CalendarProvider, OnModuleInit {
    private configService;
    private readonly logger;
    private calendar;
    private calendarId;
    name: string;
    constructor(configService: ConfigService);
    onModuleInit(): Promise<void>;
    private initialize;
    isAvailable(): Promise<boolean>;
    canCreateEvents(): boolean;
    getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]>;
    createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent>;
    updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;
    deleteEvent(eventId: string): Promise<void>;
}
