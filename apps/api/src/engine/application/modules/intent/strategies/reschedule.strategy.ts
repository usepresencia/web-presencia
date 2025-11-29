import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class RescheduleStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        const normalized = this.normalize(message);
        const keywords = [
            'remarcar',
            'reagendar',
            'outro dia',
            'mudar horario',
            'trocar horario',
            'adiar',
            'antecipar',
            'alterar horario',
            'passar para',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.RESCHEDULE;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
