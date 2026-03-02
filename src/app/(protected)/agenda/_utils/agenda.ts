/**
 * Utilitários para a página de agenda (agendamentos do dia).
 * dateFrom/dateTo em YYYY-MM-DD para GET /professional/me/appointments.
 *
 * @module agenda
 * @author agendaflow.com.br
 */

const MONTH_NAMES = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
];

export const WEEKDAY_LABELS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'] as const;

/** Converte Date para YYYY-MM-DD no fuso local. */
export function toDateOnlyString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Retorna dateFrom e dateTo para um único dia (YYYY-MM-DD).
 * dateTo é o dia seguinte para o backend interpretar como intervalo [dateFrom, dateTo) e incluir todo o dia.
 */
export function getDayRange(date: Date): { dateFrom: string; dateTo: string } {
    const dateFrom = toDateOnlyString(date);
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const dateTo = toDateOnlyString(next);
    return { dateFrom, dateTo };
}

/**
 * Título da agenda: "Agendamentos de hoje/amanhã/ontem" ou "Agendamento de {dia} de {mês}".
 */
export function getAgendaDayTitle(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const time = d.getTime();
    const todayTime = today.getTime();
    const oneDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.round((time - todayTime) / oneDay);

    if (diffDays === 0) return 'Agendamentos de hoje';
    if (diffDays === 1) return 'Agendamentos de amanhã';
    if (diffDays === -1) return 'Agendamentos de ontem';

    const dayNum = d.getDate();
    const month = MONTH_NAMES[d.getMonth()];
    return `Agendamento de ${dayNum} de ${month}`;
}

/**
 * Retorna um array de 7 dias com o dia central no meio: 3 antes, centro, 3 depois.
 * Útil para a faixa de dias (DateStrip): o dia selecionado fica sempre no centro.
 */
export function getWeekDaysAround(centerDate: Date): Date[] {
    const center = new Date(centerDate);
    center.setHours(0, 0, 0, 0);
    const days: Date[] = [];
    for (let i = -3; i <= 3; i++) {
        const d = new Date(center);
        d.setDate(center.getDate() + i);
        days.push(d);
    }
    return days;
}
