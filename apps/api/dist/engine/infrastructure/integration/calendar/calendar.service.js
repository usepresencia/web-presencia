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
var CalendarService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CalendarService = void 0;
const data_loader_service_1 = require("../../data/data-loader.service");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let CalendarService = CalendarService_1 = class CalendarService {
    configService;
    dataLoaderService;
    logger = new common_1.Logger(CalendarService_1.name);
    providers = [];
    constructor(configService, dataLoaderService) {
        this.configService = configService;
        this.dataLoaderService = dataLoaderService;
    }
    registerProvider(provider) {
        this.providers.push(provider);
        this.logger.log(`Registered calendar provider: ${provider.name}`);
    }
    async isAnyProviderAvailable() {
        if (this.providers.length === 0) {
            return false;
        }
        const writableProviders = this.providers.filter(p => p.canCreateEvents());
        for (const provider of writableProviders) {
            if (await provider.isAvailable()) {
                return true;
            }
        }
        return false;
    }
    async getEvents(startDate, endDate) {
        if (this.providers.length === 0) {
            this.logger.warn('No calendar providers configured.');
            return [];
        }
        const promises = this.providers.map(async (provider) => {
            try {
                const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000));
                const eventsPromise = provider.isAvailable().then(available => {
                    if (available) {
                        return provider.getEvents(startDate, endDate);
                    }
                    return [];
                });
                return await Promise.race([eventsPromise, timeoutPromise]);
            }
            catch (error) {
                this.logger.error(`Failed to fetch events from ${provider.name}`, error);
                return [];
            }
        });
        const results = await Promise.allSettled(promises);
        const successfulEvents = results
            .filter((r) => r.status === 'fulfilled')
            .map(r => r.value)
            .flat()
            .filter((e) => !!e);
        const failureCount = results.filter(r => r.status === 'rejected').length;
        if (failureCount === this.providers.length && this.providers.length > 0) {
            this.logger.error('All calendar providers failed.');
            return [];
        }
        return this.consolidateEvents(successfulEvents);
    }
    consolidateEvents(events) {
        const uniqueEvents = new Map();
        events.forEach(event => {
            const key = `${event.title}-${event.startTime.getTime()}-${event.endTime.getTime()}`;
            if (!uniqueEvents.has(key)) {
                uniqueEvents.set(key, event);
            }
        });
        return Array.from(uniqueEvents.values()).sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
    }
    async getAvailability(date, serviceId) {
        const dayOfWeek = date.getDay();
        const schedule = this.dataLoaderService.getScheduleByDay(dayOfWeek);
        if (!schedule || !schedule.isAvailable || !schedule.startTime || !schedule.endTime) {
            return [];
        }
        const businessConfig = this.dataLoaderService.getBusinessConfig();
        let serviceDuration = businessConfig.defaultServiceDuration || 60;
        if (serviceId) {
            const service = this.dataLoaderService.getServiceById(serviceId);
            if (service) {
                serviceDuration = service.durationMinutes;
            }
        }
        const workStart = this.setTime(date, schedule.startTime);
        const workEnd = this.setTime(date, schedule.endTime);
        let events = [];
        try {
            events = await this.getEvents(workStart, workEnd);
        }
        catch (error) {
            this.logger.error('Could not fetch events for availability check', error);
            return [];
        }
        if (schedule.breakStart && schedule.breakEnd) {
            const breakStartTime = this.setTime(date, schedule.breakStart);
            const breakEndTime = this.setTime(date, schedule.breakEnd);
            events.push({
                id: 'break',
                title: 'Lunch Break',
                startTime: breakStartTime,
                endTime: breakEndTime,
                provider: 'system',
            });
        }
        const slots = [];
        let currentSlotStart = workStart;
        const now = new Date();
        const slotInterval = businessConfig.slotInterval;
        while (currentSlotStart.getTime() + serviceDuration * 60000 <= workEnd.getTime()) {
            const currentSlotEnd = new Date(currentSlotStart.getTime() + serviceDuration * 60000);
            const isBusy = events.some(event => {
                return currentSlotStart < event.endTime && currentSlotEnd > event.startTime;
            });
            const isPast = currentSlotStart < now;
            if (!isBusy && !isPast) {
                slots.push({ start: currentSlotStart, end: currentSlotEnd });
            }
            currentSlotStart = new Date(currentSlotStart.getTime() + slotInterval * 60000);
        }
        return slots;
    }
    setTime(date, timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const businessConfig = this.dataLoaderService.getBusinessConfig();
        const timezone = businessConfig.timezone || 'America/Sao_Paulo';
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();
        const newDate = new Date(year, month, day, hours, minutes, 0, 0);
        return newDate;
    }
    async createEvent(event) {
        if (this.providers.length === 0) {
            throw new Error('No calendar providers configured.');
        }
        const writableProviders = this.providers.filter(p => p.canCreateEvents());
        if (writableProviders.length === 0) {
            throw new Error('No writable calendar providers available.');
        }
        const errors = [];
        for (const provider of writableProviders) {
            try {
                if (await provider.isAvailable()) {
                    const createdEvent = await provider.createEvent(event);
                    this.logger.log(`Event created in ${provider.name}`);
                    return createdEvent;
                }
            }
            catch (error) {
                this.logger.error(`Failed to create event in ${provider.name}`, error);
                errors.push(error);
            }
        }
        throw new Error('Failed to create event in any provider.');
    }
};
exports.CalendarService = CalendarService;
exports.CalendarService = CalendarService = CalendarService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        data_loader_service_1.DataLoaderService])
], CalendarService);
//# sourceMappingURL=calendar.service.js.map