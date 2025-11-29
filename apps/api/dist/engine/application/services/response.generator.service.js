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
var ResponseGeneratorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseGeneratorService = void 0;
const intent_enum_1 = require("../modules/intent/intent.enum");
const data_loader_service_1 = require("../../infrastructure/data/data-loader.service");
const calendar_service_1 = require("../../infrastructure/integration/calendar/calendar.service");
const openai_client_1 = require("../../infrastructure/llm/openai.client");
const common_1 = require("@nestjs/common");
const appointment_service_1 = require("./appointment.service");
const conversation_context_service_1 = require("./conversation.context.service");
const prompt_builder_service_1 = require("./prompt.builder.service");
let ResponseGeneratorService = ResponseGeneratorService_1 = class ResponseGeneratorService {
    openaiClient;
    promptBuilderService;
    conversationContextService;
    calendarService;
    appointmentService;
    dataLoaderService;
    logger = new common_1.Logger(ResponseGeneratorService_1.name);
    constructor(openaiClient, promptBuilderService, conversationContextService, calendarService, appointmentService, dataLoaderService) {
        this.openaiClient = openaiClient;
        this.promptBuilderService = promptBuilderService;
        this.conversationContextService = conversationContextService;
        this.calendarService = calendarService;
        this.appointmentService = appointmentService;
        this.dataLoaderService = dataLoaderService;
    }
    async generateResponse(context) {
        const { profile, intent, history, message, clientId } = context;
        const tone = profile.toneAdjustmentsByIntent[intent] ?? {
            styleModifier: profile.tone,
            temperature: 0.7,
        };
        let systemPrompt = this.promptBuilderService.buildSystemPrompt(profile, intent);
        if (intent === intent_enum_1.Intent.INFO || this.isServiceInquiry(message)) {
            const catalog = this.formatCatalog();
            systemPrompt += `\n\nCATÁLOGO DE SERVIÇOS:\n${catalog}\nIMPORTANTE: Use EXCLUSIVAMENTE estas informações para responder perguntas sobre preços, duração e detalhes dos serviços. Se o cliente perguntar sobre algo que não está no catálogo, diga educadamente que não oferecemos esse serviço. Use as descrições visuais para enriquecer a resposta se o cliente perguntar sobre estilos ou detalhes.`;
        }
        if (intent === intent_enum_1.Intent.PRE_ATTENDANCE) {
            let serviceId;
            const services = this.dataLoaderService.getActiveServices();
            const messageLower = message.toLowerCase();
            for (const service of services) {
                if (messageLower.includes(service.name.toLowerCase())) {
                    serviceId = service.id;
                    break;
                }
            }
            let slots = [];
            let retryCount = 0;
            const maxRetries = 2;
            while (retryCount <= maxRetries) {
                try {
                    slots = await this.calendarService.getAvailability(new Date(), serviceId);
                    break;
                }
                catch (error) {
                    retryCount++;
                    if (retryCount <= maxRetries) {
                        this.logger.warn(`Availability fetch failed, retry ${retryCount}/${maxRetries}`, error);
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                    else {
                        this.logger.error('Error fetching availability after retries', error);
                        systemPrompt += `\n\nDIGA AO CLIENTE: "Só um momentinho que vou conferir a agenda... Deixa eu ver aqui..." e tente ajudar de forma natural.`;
                        break;
                    }
                }
            }
            if (slots.length > 0) {
                const slotsText = slots
                    .map(s => {
                    const start = s.start.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                    });
                    const end = s.end.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                    });
                    return `${start} - ${end}`;
                })
                    .join('\n');
                systemPrompt += `\n\nHORARIOS DISPONIVEIS HOJE:\n${slotsText}\nUse APENAS estes horarios para oferecer opcoes ao cliente.`;
                this.conversationContextService.setPendingAppointment(clientId, {
                    serviceId,
                    offeredSlots: slots,
                    timestamp: Date.now(),
                });
            }
            else if (retryCount > maxRetries) {
            }
            else {
                systemPrompt += `\n\nNAO HA HORARIOS DISPONIVEIS HOJE. Informe isso ao cliente de forma natural e sugira verificar outro dia.`;
            }
        }
        else if (intent === intent_enum_1.Intent.CONFIRMATION) {
            const result = await this.appointmentService.scheduleAppointment(context, message);
            this.registerAssistantMessageSafely(clientId, result);
            return result;
        }
        const messages = this.buildMessages(history, message);
        try {
            const response = await this.openaiClient.create({
                model: 'gpt-4o-mini',
                input: [{ role: 'system', content: systemPrompt }, ...messages],
                max_output_tokens: 200,
                temperature: tone.temperature,
            });
            const text = response?.output?.[0]?.content?.[0]?.text?.trim();
            if (!text) {
                this.logger.warn('Empty or invalid response from OpenAI API');
                const fallback = this.getFallbackResponse(intent, profile);
                this.registerAssistantMessageSafely(clientId, fallback);
                return fallback;
            }
            const clean = this.filterAvoidPhrases(text, profile);
            this.registerAssistantMessageSafely(clientId, clean);
            return clean;
        }
        catch (error) {
            this.logger.error(`Erro ao gerar resposta: ${error.message}`, error.stack);
            const fallback = this.getFallbackResponse(intent, profile);
            this.registerAssistantMessageSafely(clientId, fallback);
            return fallback;
        }
    }
    buildMessages(history, currentMessage) {
        const safeHistory = history || [];
        const filteredHistory = safeHistory.filter((msg, index) => !(index === safeHistory.length - 1 &&
            msg.text === currentMessage &&
            msg.from === 'client'));
        const msgs = filteredHistory.map(h => ({
            role: h.from === 'client' ? 'user' : 'assistant',
            content: h.text,
        }));
        msgs.push({
            role: 'user',
            content: currentMessage,
        });
        return msgs;
    }
    filterAvoidPhrases(text, profile) {
        if (!text || text.trim().length === 0) {
            return 'Desculpa, pode repetir?';
        }
        let clean = text;
        for (const phrase of profile.avoid) {
            const regex = new RegExp(phrase, 'gi');
            clean = clean.replace(regex, '');
        }
        const cleaned = clean.trim();
        if (cleaned.length === 0) {
            return 'Desculpa, pode repetir?';
        }
        return cleaned;
    }
    getFallbackResponse(intent, profile) {
        const openings = profile.linguisticTraits.openings;
        const opening = openings.length > 0
            ? openings[Math.floor(Math.random() * openings.length)]
            : 'Ola! Como posso ajudar?';
        switch (intent) {
            case intent_enum_1.Intent.GREETING:
                return opening;
            case intent_enum_1.Intent.INFO:
                return `${opening} Deixa eu ver isso pra voce rapidinho`;
            case intent_enum_1.Intent.PRE_ATTENDANCE:
                return 'Claro! Vou verificar isso agora mesmo :)';
            case intent_enum_1.Intent.CONFIRMATION:
                return 'Perfeito! Confirmei aqui pra voce.';
            default:
                return opening;
        }
    }
    registerAssistantMessageSafely(clientId, text) {
        try {
            this.conversationContextService.addAssistantMessage(clientId, text);
        }
        catch (error) {
            this.logger.warn(`Failed to register assistant message for client ${clientId}: ${error.message}`);
        }
    }
    isServiceInquiry(message) {
        const keywords = [
            'preço',
            'valor',
            'quanto custa',
            'serviços',
            'opções',
            'cortes',
            'catálogo',
            'quais',
            'tem',
        ];
        const lower = message.toLowerCase();
        return keywords.some(k => lower.includes(k));
    }
    formatCatalog() {
        const services = this.dataLoaderService.getActiveServices();
        return services
            .map(s => {
            let info = `- ${s.name}: R$ ${s.price.toFixed(2)} (${s.durationMinutes} min)`;
            if (s.description)
                info += ` - ${s.description}`;
            if (s.imageDescription)
                info += `\n  Detalhes visuais: ${s.imageDescription}`;
            return info;
        })
            .join('\n');
    }
};
exports.ResponseGeneratorService = ResponseGeneratorService;
exports.ResponseGeneratorService = ResponseGeneratorService = ResponseGeneratorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [openai_client_1.OpenAIClient,
        prompt_builder_service_1.PromptBuilderService,
        conversation_context_service_1.ConversationContextService,
        calendar_service_1.CalendarService,
        appointment_service_1.AppointmentService,
        data_loader_service_1.DataLoaderService])
], ResponseGeneratorService);
//# sourceMappingURL=response.generator.service.js.map