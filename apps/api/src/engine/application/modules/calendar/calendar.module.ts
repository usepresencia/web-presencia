import { CalendarController } from '@/engine/application/modules/calendar/calendar.controller';
import { CalendarModule as CalendarInfraModule } from '@/engine/infrastructure/integration/calendar/calendar.module';
import { Module } from '@nestjs/common';

@Module({
    imports: [CalendarInfraModule],
    controllers: [CalendarController],
})
export class CalendarAppModule {}
