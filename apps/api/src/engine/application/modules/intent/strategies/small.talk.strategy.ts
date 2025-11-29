import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class SmallTalkStrategy implements IntentStrategy {
    matches(message: string): boolean {
        const normalized = this.normalize(message);
        const keywords = [
            'tudo bem',
            'como voce esta',
            'como você esta',
            'como voce ta',
            'como você ta',
            'como vai',
            'bom demais',
            'que calor',
            'que frio',
            'dia lindo',
            'rs',
            'kk',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.SMALL_TALK;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
