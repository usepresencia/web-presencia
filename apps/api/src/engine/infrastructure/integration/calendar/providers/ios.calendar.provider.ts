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

    // eslint-disable-next-line @typescript-eslint/require-await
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
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
            const jcalData = ICAL.parse(response.data);
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
            const comp = new ICAL.Component(jcalData);
            const vevents = comp.getAllSubcomponents('vevent');

            const events: CalendarEvent[] = [];

            vevents.forEach((vevent: any) => {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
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

    // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
    async createEvent(_event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }

    // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
    async updateEvent(_eventId: string, _event: Partial<CalendarEvent>): Promise<CalendarEvent> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }

    // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
    async deleteEvent(_eventId: string): Promise<void> {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }
}
