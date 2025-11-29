"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GoogleCalendarProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCalendarProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const googleapis_1 = require("googleapis");
let GoogleCalendarProvider = GoogleCalendarProvider_1 = class GoogleCalendarProvider {
    configService;
    logger = new common_1.Logger(GoogleCalendarProvider_1.name);
    calendar;
    calendarId;
    name = 'Google Calendar';
    constructor(configService) {
        this.configService = configService;
    }
    async onModuleInit() {
        await this.initialize();
    }
    async initialize() {
        try {
            const credentialsJson = this.configService.get('GOOGLE_CREDENTIALS_JSON');
            let auth;
            if (credentialsJson) {
                auth = new googleapis_1.google.auth.GoogleAuth({
                    credentials: JSON.parse(credentialsJson),
                    scopes: ['https://www.googleapis.com/auth/calendar'],
                });
            }
            else {
                auth = new googleapis_1.google.auth.GoogleAuth({
                    scopes: ['https://www.googleapis.com/auth/calendar'],
                });
            }
            const authClient = await auth.getClient();
            this.calendar = googleapis_1.google.calendar({ version: 'v3', auth: authClient });
            this.calendarId = this.configService.get('GOOGLE_CALENDAR_ID', 'primary');
            this.logger.log('Google Calendar provider initialized');
        }
        catch (error) {
            this.logger.error('Failed to initialize Google Calendar provider', error);
        }
    }
    async isAvailable() {
        return !!this.calendar;
    }
    canCreateEvents() {
        return true;
    }
    async getEvents(startDate, endDate) {
        if (!this.calendar)
            return [];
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
                };
            })
                .filter((e) => e !== null);
        }
        catch (error) {
            this.logger.error('Error fetching Google Calendar events', error);
            return [];
        }
    }
    async createEvent(event) {
        if (!this.calendar)
            throw new Error('Google Calendar not initialized');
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
    async updateEvent(eventId, event) {
        if (!this.calendar)
            throw new Error('Google Calendar not initialized');
        const requestBody = {};
        if (event.title)
            requestBody.summary = event.title;
        if (event.description)
            requestBody.description = event.description;
        if (event.location)
            requestBody.location = event.location;
        if (event.startTime)
            requestBody.start = { dateTime: event.startTime.toISOString() };
        if (event.endTime)
            requestBody.end = { dateTime: event.endTime.toISOString() };
        const response = await this.calendar.events.patch({
            calendarId: this.calendarId,
            eventId: eventId,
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
    async deleteEvent(eventId) {
        if (!this.calendar)
            throw new Error('Google Calendar not initialized');
        await this.calendar.events.delete({
            calendarId: this.calendarId,
            eventId: eventId,
        });
    }
};
exports.GoogleCalendarProvider = GoogleCalendarProvider;
exports.GoogleCalendarProvider = GoogleCalendarProvider = GoogleCalendarProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], GoogleCalendarProvider);
//# sourceMappingURL=google.calendar.provider.js.map