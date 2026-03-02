/**
 * Utilitários para manipulação de janelas de expediente e disponibilidade por dia.
 *
 * @module availability
 * @author agendaflow.com.br
 */
import type { AvailabilityResponse } from '@/lib/api-client';

export const DAY_LABELS: Record<number, string> = {
    0: 'Domingo',
    1: 'Segunda',
    2: 'Terça',
    3: 'Quarta',
    4: 'Quinta',
    5: 'Sexta',
    6: 'Sábado',
};

export const DAYS_ORDER = [0, 1, 2, 3, 4, 5, 6] as const;

export type DayWindow = {
    startTime: string;
    endTime: string;
};

export function buildDayRowsFromAvailability(
    list: AvailabilityResponse[],
): Record<number, DayWindow[]> {
    const rows: Record<number, DayWindow[]> = {};
    for (let d = 0; d <= 6; d++) {
        const items = list.filter(a => a.dayOfWeek === d);
        rows[d] =
            items.length > 0
                ? items.map(item => ({
                      startTime: item.startTime,
                      endTime: item.endTime,
                  }))
                : [{ startTime: '', endTime: '' }];
    }
    return rows;
}

export const DEFAULT_START = '09:00';
export const DEFAULT_END = '18:00';

export function isDayOpen(windows: DayWindow[]): boolean {
    return windows.some(
        w => Boolean(w.startTime.trim() && w.endTime.trim()),
    );
}

export function formatWindowsSummary(windows: DayWindow[]): string {
    const valid = windows.filter(
        w => w.startTime.trim() && w.endTime.trim(),
    );
    return valid.map(w => `${w.startTime}–${w.endTime}`).join(', ');
}
