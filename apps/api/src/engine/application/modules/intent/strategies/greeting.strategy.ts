import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class GreetingStrategy implements IntentStrategy {
    matches(message: string): boolean {
        const normalized = this.normalize(message);
        const keywords = [
            'oi',
            'ola',
            'olá',
            'bom dia',
            'boa tarde',
            'boa noite',
            'oii',
            'e ai',
            'eae',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.GREETING;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
