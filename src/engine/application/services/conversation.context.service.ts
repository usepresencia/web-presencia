import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { PendingAppointment } from '@/engine/domain/appointment/pending-appointment.interface';
import {
    ConversationContext,
    ConversationMessage,
} from '@/engine/domain/conversation/conversation.context';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { DefaultAssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile.default';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class ConversationContextService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(ConversationContextService.name);
    private memory = new Map<string, ConversationContext>();
    private cleanupInterval?: NodeJS.Timeout;
    private readonly EXPIRATION_MS = 30 * 60 * 1000; // 30 minutes

    onModuleInit() {
        this.cleanupInterval = setInterval(
            () => {
                this.cleanupExpiredAppointments();
            },
            5 * 60 * 1000,
        );
        this.logger.log('Context cleanup scheduled');
    }

    onModuleDestroy() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
    }

    private cleanupExpiredAppointments(): void {
        const now = Date.now();
        let cleanedCount = 0;

        for (const [clientId, context] of this.memory.entries()) {
            if (context.pendingAppointment) {
                if (now - context.pendingAppointment.timestamp > this.EXPIRATION_MS) {
                    delete context.pendingAppointment;
                    cleanedCount++;
                }
            }
        }

        if (cleanedCount > 0) {
            this.logger.log(`Cleaned ${cleanedCount} expired pending appointments`);
        }
    }

    createContext(
        clientId: string,
        message: string,
        intent: Intent,
        profile?: AssistantProfile,
    ): ConversationContext {
        if (!clientId?.trim()) {
            throw new Error(
                '[ConversationContextService] clientId is required and cannot be empty',
            );
        }
        if (!message?.trim()) {
            throw new Error('[ConversationContextService] message is required and cannot be empty');
        }

        const existing = this.memory.get(clientId);

        const history = existing?.history ?? [];
        const contextProfile = profile ?? existing?.profile ?? DefaultAssistantProfile;

        const MAX_HISTORY_LENGTH = 20;
        const newMessage: ConversationMessage = {
            from: 'client' as const,
            text: message,
            timestamp: new Date(),
        };

        const fullHistory: ConversationMessage[] = [...history, newMessage];

        const limitedHistory = fullHistory.slice(-MAX_HISTORY_LENGTH);

        const context: ConversationContext = {
            clientId,
            message,
            intent,
            profile: contextProfile,
            history: limitedHistory,
            timestamp: new Date(),
        };

        this.memory.set(clientId, context);
        return context;
    }

    addAssistantMessage(clientId: string, text: string): void {
        const ctx = this.memory.get(clientId);

        if (!ctx) {
            throw new Error(
                `[ConversationContextService] No context found for client: ${clientId}`,
            );
        }

        const assistantMessage: ConversationMessage = {
            from: 'assistant' as const,
            text,
            timestamp: new Date(),
        };

        ctx.history.push(assistantMessage);
    }

    getContext(clientId: string): ConversationContext | undefined {
        return this.memory.get(clientId);
    }

    clearContext(clientId: string): boolean {
        return this.memory.delete(clientId);
    }

    clearAll(): void {
        this.memory.clear();
    }

    setPendingAppointment(clientId: string, pending: PendingAppointment): void {
        const ctx = this.memory.get(clientId);
        if (ctx) {
            ctx.pendingAppointment = pending;
        } else {
            this.logger.debug(
                `Cannot set pending appointment: no context found for client ${clientId}`,
            );
        }
    }

    getPendingAppointment(clientId: string): PendingAppointment | undefined {
        const ctx = this.memory.get(clientId);
        if (!ctx) {
            this.logger.debug(
                `Cannot get pending appointment: no context found for client ${clientId}`,
            );
        }
        return ctx?.pendingAppointment;
    }

    clearPendingAppointment(clientId: string): void {
        const ctx = this.memory.get(clientId);
        if (ctx) {
            delete ctx.pendingAppointment;
        } else {
            this.logger.debug(
                `Cannot clear pending appointment: no context found for client ${clientId}`,
            );
        }
    }

    forceCleanupExpiredAppointments(): void {
        this.cleanupExpiredAppointments();
    }
}
