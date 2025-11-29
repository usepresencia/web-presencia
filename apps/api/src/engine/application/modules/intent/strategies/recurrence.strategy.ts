import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class RecurrenceStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        const normalized = this.normalize(message);
        const keywords = [
            'retorno',
            'proxima vez',
            'próxima vez',
            'quando volto',
            'quando devo voltar',
            'proximo retorno',
            'próximo retorno',
            'manutencao',
            'manutenção',
            'refazer',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.RECURRENCE;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
