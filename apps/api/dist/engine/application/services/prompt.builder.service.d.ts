import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { AssistantProfile } from '@/engine/domain/conversation/valueObjects/assistant.profile';
export declare class PromptBuilderService {
    buildSystemPrompt(profile: AssistantProfile, intent: Intent): string;
}
