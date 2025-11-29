import { ConversationContext } from '@/engine/domain/conversation/conversation.context';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { CalendarService } from '@/engine/infrastructure/integration/calendar/calendar.service';
import { ConversationContextService } from './conversation.context.service';
import { DateExtractorService } from './date-extractor.service';
export declare class AppointmentService {
    private calendarService;
    private dateExtractorService;
    private dataLoaderService;
    private conversationContextService;
    private readonly logger;
    constructor(calendarService: CalendarService, dateExtractorService: DateExtractorService, dataLoaderService: DataLoaderService, conversationContextService: ConversationContextService);
    scheduleAppointment(context: ConversationContext, text: string): Promise<string>;
    private formatDateTime;
}
