import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { calendar_v3, google } from 'googleapis';
import { CalendarEvent, CalendarProvider } from '../calendar.provider.interface';

@Injectable()
export class GoogleCalendarProvider implements CalendarProvider, OnModuleInit {
    private readonly logger = new Logger(GoogleCalendarProvider.name);
    private calendar!: calendar_v3.Calendar;
    private calendarId!: string;
    public name = 'Google Calendar';

    constructor(private configService: ConfigService) {}

    async onModuleInit() {
        await this.initialize();
    }

    private async initialize() {
        try {
            const credentialsJson = this.configService.get<string>('GOOGLE_CREDENTIALS_JSON');

            let auth;
            if (credentialsJson) {
                auth = new google.auth.GoogleAuth({
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                    credentials: JSON.parse(credentialsJson),
                    scopes: ['https://www.googleapis.com/auth/calendar'],
                });
            } else {
                auth = new google.auth.GoogleAuth({
                    scopes: ['https://www.googleapis.com/auth/calendar'],
                });
            }

            const authClient = await auth.getClient();
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            this.calendar = google.calendar({ version: 'v3', auth: authClient as any });
            this.calendarId = this.configService.get<string>('GOOGLE_CALENDAR_ID', 'primary');
            this.logger.log('Google Calendar provider initialized');
        } catch (error) {
            this.logger.error('Failed to initialize Google Calendar provider', error);
        }
    }

    // eslint-disable-next-line @typescript-eslint/require-await
    async isAvailable(): Promise<boolean> {
        return !!this.calendar;
    }
    getCalendar(): calendar_v3.Calendar {
        if (!this.calendar) {
            throw new Error(
                'Google Calendar provider not initialized. ' +
                    'Ensure onModuleInit() completed successfully.',
            );
        }

        return this.calendar;
    }

    canCreateEvents(): boolean {
        return true;
    }

    async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
        if (!this.calendar) return [];

        try {
            const response = await this.calendar.events.list({
                calendarId: this.calendarId,
                timeMin: startDate.toISOString(),
                timeMax: endDate.toISOString(),
                singleEvents: true,
                orderBy: 'startTime',
            });

            return (response.data.items || [])
                .map(item => {
                    const start = item.start?.dateTime || item.start?.date;
                    const end = item.end?.dateTime || item.end?.date;

                    if (!start || !end) {
                        return null;
                    }

                    return {
                        id: item.id || 'unknown',
                        title: item.summary || 'No Title',
                        startTime: new Date(start),
                        endTime: new Date(end),
                        description: item.description || undefined,
                        location: item.location || undefined,
                        provider: this.name,
                    } as CalendarEvent;
                })
                .filter((e): e is CalendarEvent => e !== null);
        } catch (error) {
            this.logger.error('Error fetching Google Calendar events', error);
            // RN-003: Return empty array instead of throwing
            return [];
        }
    }

    async createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
        if (!this.calendar) throw new Error('Google Calendar not initialized');

        const response = await this.calendar.events.insert({
            calendarId: this.calendarId,
            requestBody: {
                summary: event.title,
                description: event.description,
                location: event.location,
                start: { dateTime: event.startTime.toISOString() },
                end: { dateTime: event.endTime.toISOString() },
            },
        });

        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const start = response.data.start?.dateTime || response.data.start?.date;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const end = response.data.end?.dateTime || response.data.end?.date;

        return {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
            id: response.data.id || 'unknown',
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            title: response.data.summary || 'No Title',
            startTime: start ? new Date(start) : new Date(),
            endTime: end ? new Date(end) : new Date(),
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            description: response.data.description || undefined,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            location: response.data.location || undefined,
            provider: this.name,
        };
    }

    async updateEvent(eventId: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> {
        if (!this.calendar) throw new Error('Google Calendar not initialized');

        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const requestBody: any = {};
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (event.title) requestBody.summary = event.title;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (event.description) requestBody.description = event.description;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (event.location) requestBody.location = event.location;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (event.startTime) requestBody.start = { dateTime: event.startTime.toISOString() };
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        if (event.endTime) requestBody.end = { dateTime: event.endTime.toISOString() };

        const response = await this.calendar.events.patch({
            calendarId: this.calendarId,
            eventId: eventId,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            requestBody,
        });

        const start = response.data.start?.dateTime || response.data.start?.date;

        const end = response.data.end?.dateTime || response.data.end?.date;

        return {
            id: response.data.id || 'unknown',

            title: response.data.summary || 'No Title',
            startTime: start ? new Date(start) : new Date(),
            endTime: end ? new Date(end) : new Date(),

            description: response.data.description || undefined,

            location: response.data.location || undefined,
            provider: this.name,
        };
    }

    async deleteEvent(eventId: string): Promise<void> {
        if (!this.calendar) throw new Error('Google Calendar not initialized');
        await this.calendar.events.delete({
            calendarId: this.calendarId,
            eventId: eventId,
        });
    }
}
