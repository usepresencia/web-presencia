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
var AppointmentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentService = void 0;
const data_loader_service_1 = require("../../infrastructure/data/data-loader.service");
const calendar_service_1 = require("../../infrastructure/integration/calendar/calendar.service");
const common_1 = require("@nestjs/common");
const conversation_context_service_1 = require("./conversation.context.service");
const date_extractor_service_1 = require("./date-extractor.service");
let AppointmentService = AppointmentService_1 = class AppointmentService {
    calendarService;
    dateExtractorService;
    dataLoaderService;
    conversationContextService;
    logger = new common_1.Logger(AppointmentService_1.name);
    constructor(calendarService, dateExtractorService, dataLoaderService, conversationContextService) {
        this.calendarService = calendarService;
        this.dateExtractorService = dateExtractorService;
        this.dataLoaderService = dataLoaderService;
        this.conversationContextService = conversationContextService;
    }
    async scheduleAppointment(context, text) {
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
            const service = this.dataLoaderService.getServiceById(context.pendingAppointment.serviceId);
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
            const event = {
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
        }
        catch (error) {
            this.logger.error('Failed to create appointment', error);
            return 'Deixa eu tentar de novo... Pode repetir o horário pra mim?';
        }
    }
    formatDateTime(date) {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${day}/${month} às ${hours}:${minutes}`;
    }
};
exports.AppointmentService = AppointmentService;
exports.AppointmentService = AppointmentService = AppointmentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [calendar_service_1.CalendarService,
        date_extractor_service_1.DateExtractorService,
        data_loader_service_1.DataLoaderService,
        conversation_context_service_1.ConversationContextService])
], AppointmentService);
//# sourceMappingURL=appointment.service.js.map