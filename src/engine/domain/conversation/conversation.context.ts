import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { PendingAppointment } from '@/engine/domain/appointment/pending-appointment.interface';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';

export interface ConversationMessage {
    from: 'client' | 'assistant';
    text: string;
    timestamp: Date;
}

export interface ConversationContext {
    clientId: string;
    message: string;
    intent: Intent;
    profile: AssistantProfile;
    history: Array<{
        from: 'client' | 'assistant';
        text: string;
        timestamp: Date;
    }>;
    timestamp: Date;
    pendingAppointment?: PendingAppointment;
}
