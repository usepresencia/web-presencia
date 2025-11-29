import { Intent } from '@/engine/application/modules/intent/intent.enum';
import { IntentStrategy } from '@/engine/application/modules/intent/intent.strategy.interface';

export class PreAttendanceStrategy implements IntentStrategy {
    async matches(message: string): Promise<boolean> {
        const normalized = this.normalize(message);
        const keywords = [
            'agendar',
            'marcar',
            'horario',
            'horário',
            'agenda',
            'tem vaga',
            'quero horario',
            'quero marcar',
            'preciso marcar',
            'reservar',
        ];

        return keywords.some(keyword => normalized.includes(keyword));
    }
    getIntent(): Intent {
        return Intent.PRE_ATTENDANCE;
    }

    private normalize(text: string): string {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
}
