import { Intent } from '@/engine/application/modules/intent/intent.enum';
import {
    ConversationContext,
    ConversationMessage,
} from '@/engine/domain/conversation/conversation.context';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { DataLoaderService } from '@/engine/infrastructure/data/data-loader.service';
import { TimeSlot } from '@/engine/infrastructure/integration/calendar/calendar.provider.interface';
import { CalendarService } from '@/engine/infrastructure/integration/calendar/calendar.service';
import { OpenAIClient } from '@/engine/infrastructure/llm/openai.client';
import { Injectable, Logger } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { ConversationContextService } from './conversation.context.service';
import { PromptBuilderService } from './prompt.builder.service';

type ToneAdjustment = {
    styleModifier: string;
    temperature: number;
};

@Injectable()
export class ResponseGeneratorService {
    private readonly logger = new Logger(ResponseGeneratorService.name);

    constructor(
        private readonly openaiClient: OpenAIClient,
        private readonly promptBuilderService: PromptBuilderService,
        private readonly conversationContextService: ConversationContextService,
        private readonly calendarService: CalendarService,
        private readonly appointmentService: AppointmentService,
        private readonly dataLoaderService: DataLoaderService,
    ) {}

    async generateResponse(context: ConversationContext): Promise<string> {
        const { profile, intent, history, message, clientId } = context;

        const tone: ToneAdjustment = profile.toneAdjustmentsByIntent[intent] ?? {
            styleModifier: profile.tone,
            temperature: 0.7,
        };

        let systemPrompt = this.promptBuilderService.buildSystemPrompt(profile, intent);

        // Inject Catalog for INFO intent or service inquiries
        if (intent === Intent.INFO || this.isServiceInquiry(message)) {
            const catalog = this.formatCatalog();
            systemPrompt += `\n\nCATÁLOGO DE SERVIÇOS:\n${catalog}\nIMPORTANTE: Use EXCLUSIVAMENTE estas informações para responder perguntas sobre preços, duração e detalhes dos serviços. Se o cliente perguntar sobre algo que não está no catálogo, diga educadamente que não oferecemos esse serviço. Use as descrições visuais para enriquecer a resposta se o cliente perguntar sobre estilos ou detalhes.`;
        }

        if (intent === Intent.PRE_ATTENDANCE) {
            let serviceId: string | undefined;
            const services = this.dataLoaderService.getActiveServices();

            const messageLower = message.toLowerCase();
            for (const service of services) {
                if (messageLower.includes(service.name.toLowerCase())) {
                    serviceId = service.id;
                    break;
                }
            }

            let slots: TimeSlot[] = [];
            let retryCount = 0;
            const maxRetries = 2;

            while (retryCount <= maxRetries) {
                try {
                    slots = await this.calendarService.getAvailability(new Date(), serviceId);
                    break;
                } catch (error) {
                    retryCount++;
                    if (retryCount <= maxRetries) {
                        this.logger.warn(
                            `Availability fetch failed, retry ${retryCount}/${maxRetries}`,
                            error,
                        );
                        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s before retry
                    } else {
                        this.logger.error('Error fetching availability after retries', error);
                        // Natural language error - Lucy's tone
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
            } else if (retryCount > maxRetries) {
                // Failed after retries - already added message above
            } else {
                systemPrompt += `\n\nNAO HA HORARIOS DISPONIVEIS HOJE. Informe isso ao cliente de forma natural e sugira verificar outro dia.`;
            }
        } else if (intent === Intent.CONFIRMATION) {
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
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            const errorStack = error instanceof Error ? error.stack : undefined;
            this.logger.error(`Erro ao gerar resposta: ${errorMessage}`, errorStack);

            const fallback = this.getFallbackResponse(intent, profile);
            this.registerAssistantMessageSafely(clientId, fallback);

            return fallback;
        }
    }

    private buildMessages(
        history: ConversationMessage[],
        currentMessage: string,
    ): Array<{ role: 'user' | 'assistant'; content: string }> {
        const safeHistory = history || [];

        const filteredHistory = safeHistory.filter(
            (msg, index) =>
                !(
                    index === safeHistory.length - 1 &&
                    msg.text === currentMessage &&
                    msg.from === 'client'
                ),
        );

        const msgs: Array<{ role: 'user' | 'assistant'; content: string }> = filteredHistory.map(
            h => ({
                role: h.from === 'client' ? 'user' : 'assistant',
                content: h.text,
            }),
        );

        msgs.push({
            role: 'user',
            content: currentMessage,
        });

        return msgs;
    }

    private filterAvoidPhrases(text: string, profile: AssistantProfile): string {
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

    private getFallbackResponse(intent: Intent, profile: AssistantProfile): string {
        const openings = profile.linguisticTraits.openings;
        const opening =
            openings.length > 0
                ? openings[Math.floor(Math.random() * openings.length)]
                : 'Ola! Como posso ajudar?';

        switch (intent) {
            case Intent.GREETING:
                return opening;
            case Intent.INFO:
                return `${opening} Deixa eu ver isso pra voce rapidinho`;
            case Intent.PRE_ATTENDANCE:
                return 'Claro! Vou verificar isso agora mesmo :)';
            case Intent.CONFIRMATION:
                return 'Perfeito! Confirmei aqui pra voce.';
            default:
                return opening;
        }
    }

    private registerAssistantMessageSafely(clientId: string, text: string): void {
        try {
            this.conversationContextService.addAssistantMessage(clientId, text);
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            this.logger.warn(
                `Failed to register assistant message for client ${clientId}: ${errorMessage}`,
            );
        }
    }

    private isServiceInquiry(message: string): boolean {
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

    private formatCatalog(): string {
        const services = this.dataLoaderService.getActiveServices();
        return services
            .map(s => {
                let info = `- ${s.name}: R$ ${s.price.toFixed(2)} (${s.durationMinutes} min)`;
                if (s.description) info += ` - ${s.description}`;
                if (s.imageDescription) info += `\n  Detalhes visuais: ${s.imageDescription}`;
                return info;
            })
            .join('\n');
    }
}
