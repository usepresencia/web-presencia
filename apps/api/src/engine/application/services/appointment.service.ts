import { ConversationContext } from '@/engine/domain/conversation/conversation.context';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { CalendarEvent } from '@/engine/infrastructure/integration/calendar/calendar.provider.interface';
import { CalendarService } from '@/engine/infrastructure/integration/calendar/calendar.service';
import { Injectable, Logger } from '@nestjs/common';
import { ConversationContextService } from './conversation.context.service';
import { DateExtractorService } from './date-extractor.service';

@Injectable()
export class AppointmentService {
    private readonly logger = new Logger(AppointmentService.name);

    constructor(
        private calendarService: CalendarService,
        private dateExtractorService: DateExtractorService,
        private dataLoaderService: DataLoaderService,
        private conversationContextService: ConversationContextService,
    ) {}

    async scheduleAppointment(context: ConversationContext, text: string): Promise<string> {
        if (!context.pendingAppointment) {
            return 'Hmm, percebi que outra pessoa acabou de preencher esse horário, me desculpe. Posso te indicar outro horário?';
        }

        const EXPIRATION_MS = 30 * 60 * 1000;
        const now = Date.now();
        if (now - context.pendingAppointment.timestamp > EXPIRATION_MS) {
            this.conversationContextService.clearPendingAppointment(context.clientId);
            return 'Passou um tempinho desde a ultima vez que conversamos. Vamos precisar de um novo horário.';
        }

        const date = this.dateExtractorService.extract(text, context.pendingAppointment);

        if (!date) {
            return 'Só para confirmar, pode repetir o horário, por favor?';
        }

        const businessConfig = this.dataLoaderService.getBusinessConfig();
        let serviceDuration = businessConfig.defaultServiceDuration || 60;
        let serviceTitle = 'Agendamento';

        if (context.pendingAppointment.serviceId) {
            const service = this.dataLoaderService.getServiceById(
                context.pendingAppointment.serviceId,
            );
            if (service) {
                serviceDuration = service.durationMinutes;
                serviceTitle = service.name;
            }
        }

        try {
            const isCalendarAvailable = await this.calendarService.isAnyProviderAvailable();
            if (!isCalendarAvailable) {
                this.logger.error('No calendar providers available for creating event');
                return 'Só um momento... Estou com um probleminha aqui no sistema. Pode tentar de novo daqui a pouquinho?';
            }

            const event: Omit<CalendarEvent, 'id'> = {
                title: serviceTitle,
                startTime: date,
                endTime: new Date(date.getTime() + serviceDuration * 60 * 1000),
                description: `Agendado por ${context.clientId}`,
                provider: 'system',
            };

            await this.calendarService.createEvent(event);

            this.conversationContextService.clearPendingAppointment(context.clientId);

            const formattedDateTime = this.formatDateTime(date);

            return `Perfeito! Confirmado pra ${formattedDateTime}. Te espero aqui! 🌸`;
        } catch (error) {
            this.logger.error('Failed to create appointment', error);
            return 'Deixa eu tentar de novo... Pode repetir o horário pra mim?';
        }
    }

    private formatDateTime(date: Date): string {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');

        return `${day}/${month} às ${hours}:${minutes}`;
    }
}
