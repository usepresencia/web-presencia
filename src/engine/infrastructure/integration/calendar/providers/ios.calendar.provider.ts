import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import ICAL from 'ical.js';
import { CalendarEvent, CalendarProvider } from '../calendar.provider.interface';

@Injectable()
export class IOSCalendarProvider implements CalendarProvider {
    private readonly logger = new Logger(IOSCalendarProvider.name);
    private icsUrl: string;
    public name = 'iOS Calendar';

    constructor(private configService: ConfigService) {
        this.icsUrl = this.configService.get<string>('IOS_CALENDAR_ICS_URL') || '';
    }

    async isAvailable(): Promise<boolean> {
        return !!this.icsUrl;
    }

    canCreateEvents(): boolean {
        return false; // ICS is read-only
    }

    async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
        if (!this.icsUrl) return [];

        try {
            const response = await axios.get(this.icsUrl);
            const jcalData = ICAL.parse(response.data);
            const comp = new ICAL.Component(jcalData);
            const vevents = comp.getAllSubcomponents('vevent');

            const events: CalendarEvent[] = [];

            vevents.forEach((vevent: any) => {
                const event = new ICAL.Event(vevent);
                const start = event.startDate.toJSDate();
                const end = event.endDate.toJSDate();

                if (start < endDate && end > startDate) {
                    events.push({
                        id: event.uid,
                        title: event.summary,
                        startTime: start,
                        endTime: end,
                        description: event.description,
                        location: event.location,
                        provider: this.name,
                    });
                }
            });

            return events;
        } catch (error) {
            this.logger.error('Error fetching iOS Calendar events', error);
            return [];
        }
    }

    async createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }

    async updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }

    async deleteEvent(eventId: string): Promise<void> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }
}
