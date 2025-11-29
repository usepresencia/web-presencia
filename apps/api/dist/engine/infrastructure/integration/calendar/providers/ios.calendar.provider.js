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
var IOSCalendarProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IOSCalendarProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
const ical_js_1 = require("ical.js");
let IOSCalendarProvider = IOSCalendarProvider_1 = class IOSCalendarProvider {
    configService;
    logger = new common_1.Logger(IOSCalendarProvider_1.name);
    icsUrl;
    name = 'iOS Calendar';
    constructor(configService) {
        this.configService = configService;
        this.icsUrl = this.configService.get('IOS_CALENDAR_ICS_URL') || '';
    }
    async isAvailable() {
        return !!this.icsUrl;
    }
    canCreateEvents() {
        return false;
    }
    async getEvents(startDate, endDate) {
        if (!this.icsUrl)
            return [];
        try {
            const response = await axios_1.default.get(this.icsUrl);
            const jcalData = ical_js_1.default.parse(response.data);
            const comp = new ical_js_1.default.Component(jcalData);
            const vevents = comp.getAllSubcomponents('vevent');
            const events = [];
            vevents.forEach((vevent) => {
                const event = new ical_js_1.default.Event(vevent);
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
        }
        catch (error) {
            this.logger.error('Error fetching iOS Calendar events', error);
            return [];
        }
    }
    async createEvent(event) {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }
    async updateEvent(eventId, event) {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }
    async deleteEvent(eventId) {
        throw new Error('Method not implemented for iOS Calendar (Read-only ICS).');
    }
};
exports.IOSCalendarProvider = IOSCalendarProvider;
exports.IOSCalendarProvider = IOSCalendarProvider = IOSCalendarProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], IOSCalendarProvider);
//# sourceMappingURL=ios.calendar.provider.js.map