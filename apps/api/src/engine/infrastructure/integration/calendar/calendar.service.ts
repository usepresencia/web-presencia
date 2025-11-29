import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CalendarEvent, CalendarProvider, TimeSlot } from './calendar.provider.interface';

@Injectable()
export class CalendarService {
    private readonly logger = new Logger(CalendarService.name);
    private providers: CalendarProvider[] = [];

    constructor(
        private configService: ConfigService,
        private dataLoaderService: DataLoaderService,
    ) {}

    registerProvider(provider: CalendarProvider) {
        this.providers.push(provider);
        this.logger.log(`Registered calendar provider: ${provider.name}`);
    }

    async isAnyProviderAvailable(): Promise<boolean> {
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

    async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
        if (this.providers.length === 0) {
            this.logger.warn('No calendar providers configured.');
            return [];
        }

        const promises = this.providers.map(async provider => {
            try {
                const timeoutPromise = new Promise<CalendarEvent[]>((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout')), 5000),
                );

                const eventsPromise = provider.isAvailable().then(available => {
                    if (available) {
                        return provider.getEvents(startDate, endDate);
                    }
                    return [];
                });

                return await Promise.race([eventsPromise, timeoutPromise]);
            } catch (error) {
                this.logger.error(`Failed to fetch events from ${provider.name}`, error);
                return [];
            }
        });

        const results = await Promise.allSettled(promises);

        const successfulEvents = results
            .filter((r): r is PromiseFulfilledResult<CalendarEvent[]> => r.status === 'fulfilled')
            .map(r => r.value)
            .flat()
            .filter((e): e is CalendarEvent => !!e);

        const failureCount = results.filter(r => r.status === 'rejected').length;

        if (failureCount === this.providers.length && this.providers.length > 0) {
            this.logger.error('All calendar providers failed.');
            return [];
        }

        return this.consolidateEvents(successfulEvents);
    }

    private consolidateEvents(events: CalendarEvent[]): CalendarEvent[] {
        const uniqueEvents = new Map<string, CalendarEvent>();

        events.forEach(event => {
            const key = `${event.title}-${event.startTime.getTime()}-${event.endTime.getTime()}`;
            if (!uniqueEvents.has(key)) {
                uniqueEvents.set(key, event);
            }
        });

        return Array.from(uniqueEvents.values()).sort(
            (a, b) => a.startTime.getTime() - b.startTime.getTime(),
        );
    }

    async getAvailability(date: Date, serviceId?: string): Promise<TimeSlot[]> {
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

        // Get  events
        let events: CalendarEvent[] = [];
        try {
            events = await this.getEvents(workStart, workEnd);
        } catch (error) {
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

        const slots: TimeSlot[] = [];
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

    private setTime(date: Date, timeStr: string): Date {
        const [hours, minutes] = timeStr.split(':').map(Number);

        const businessConfig = this.dataLoaderService.getBusinessConfig();
        const timezone = businessConfig.timezone || 'America/Sao_Paulo';

        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();

        const newDate = new Date(year, month, day, hours, minutes, 0, 0);

        return newDate;
    }

    async createEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
        if (this.providers.length === 0) {
            throw new Error('No calendar providers configured.');
        }

        const writableProviders = this.providers.filter(p => p.canCreateEvents());

        if (writableProviders.length === 0) {
            throw new Error('No writable calendar providers available.');
        }

        const errors: any[] = [];
        for (const provider of writableProviders) {
            try {
                if (await provider.isAvailable()) {
                    const createdEvent = await provider.createEvent(event);
                    this.logger.log(`Event created in ${provider.name}`);
                    return createdEvent;
                }
            } catch (error) {
                this.logger.error(`Failed to create event in ${provider.name}`, error);
                errors.push(error);
            }
        }

        throw new Error('Failed to create event in any provider.');
    }
}
