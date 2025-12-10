import { DataModule } from '@/engine/infrastructure/data/data.module';
import { Injectable, Logger, Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CalendarService } from './calendar.service';
import { GoogleCalendarProvider } from './providers/google.calendar.provider';
import { IOSCalendarProvider } from './providers/ios.calendar.provider';

@Injectable()
class CalendarInitializer implements OnModuleInit {
    private readonly logger = new Logger(CalendarInitializer.name);

    constructor(
        private readonly calendarService: CalendarService,
        private readonly googleProvider: GoogleCalendarProvider,
        private readonly iosProvider: IOSCalendarProvider,
    ) {}

    async onModuleInit() {
        await Promise.all([this.googleProvider.onModuleInit()]);

        this.calendarService.registerProvider(this.googleProvider);
        this.calendarService.registerProvider(this.iosProvider);
        this.logger.log('Calendar providers registered successfully');
    }
}

@Module({
    imports: [ConfigModule, DataModule],
    providers: [CalendarService, GoogleCalendarProvider, IOSCalendarProvider, CalendarInitializer],
    exports: [CalendarService],
})
export class CalendarModule {}
