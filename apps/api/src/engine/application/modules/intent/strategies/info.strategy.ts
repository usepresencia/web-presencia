import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class InfoStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        const normalized = this.normalize(message);
        const keywords = [
            'quanto',
            'preco',
            'preço',
            'valor',
            'custa',
            'funciona',
            'endereco',
            'endereço',
            'onde fica',
            'horario de atendimento',
            'que horas',
            'disponivel',
            'disponível',
            'tem vaga',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.INFO;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
