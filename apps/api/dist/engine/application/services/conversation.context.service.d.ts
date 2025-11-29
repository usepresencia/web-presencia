import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { PendingAppointment } from '@/engine/domain/appointment/pending-appointment.interface';
import { ConversationContext } from '@/engine/domain/conversation/conversation.context';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
export declare class ConversationContextService implements OnModuleInit, OnModuleDestroy {
    private readonly logger;
    private memory;
    private cleanupInterval?;
    private readonly EXPIRATION_MS;
    onModuleInit(): void;
    onModuleDestroy(): void;
    private cleanupExpiredAppointments;
    createContext(clientId: string, message: string, intent: Intent, profile?: AssistantProfile): ConversationContext;
    addAssistantMessage(clientId: string, text: string): void;
    getContext(clientId: string): ConversationContext | undefined;
    clearContext(clientId: string): boolean;
    clearAll(): void;
    setPendingAppointment(clientId: string, pending: PendingAppointment): void;
    getPendingAppointment(clientId: string): PendingAppointment | undefined;
    clearPendingAppointment(clientId: string): void;
    forceCleanupExpiredAppointments(): void;
}
