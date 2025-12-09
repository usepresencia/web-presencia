import { CalendarService } from '@/engine/infrastructure/integration/calendar/calendar.service';
import { Controller, Get } from '@nestjs/common';

@Controller('calendar')
export class CalendarController {
    constructor(private readonly calendarService: CalendarService) {}

    @Get('health')
    async health() {
        const start = new Date();
        const end = new Date();
        end.setDate(start.getDate() + 1);

        const events = await this.calendarService.getEvents(start, end);

        return {
            status: 'ok',
            providerCount: events.length,
            eventSample: events.slice(0, 1),
        };
    }
}
