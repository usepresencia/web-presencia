import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class PostSaleStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        const normalized = this.normalize(message);
        const keywords = [
            'ficou bom',
            'gostou',
            'tudo certo',
            'deu certo',
            'como ficou',
            'ajudou',
            'satisfeito',
            'satisfeita',
            'aprovou',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.POST_SALE;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
