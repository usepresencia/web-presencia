/**
 * Datas da API são strings ISO 8601 onde o HH:MM já representa o horário local BRT,
 * com sufixo Z nominal (e.g. "2026-02-24T18:00:00.000Z" = 18:00 BRT).
 * NÃO devemos usar new Date() + conversão de timezone: lemos as partes direto da string.
 *
 * @module format-api-date
 * @author presencia.com.br
 */

/**
 * Extrai "HH:MM" diretamente da string ISO da API, sem conversão de fuso horário.
 * e.g. "2026-02-24T13:30:00.000Z" → "13:30"
 */
export function formatApiTime(isoString: string): string {
    if (!isoString || isoString.length < 16) return '—';
    return isoString.substring(11, 16); // posições fixas do ISO 8601
}

/**
 * Extrai a data no formato "DD MMM YYYY" da string ISO, sem conversão de fuso horário.
 * e.g. "2026-02-24T13:30:00.000Z" → "24 fev 2026"
 */
const MONTH_ABBR = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
];

export function formatApiDateLong(isoString: string): string {
    if (!isoString || isoString.length < 10) return '—';
    const year = isoString.substring(0, 4);
    const month = parseInt(isoString.substring(5, 7), 10) - 1;
    const day = isoString.substring(8, 10);
    return `${day} ${MONTH_ABBR[month] ?? '?'} ${year}`;
}

/**
 * Extrai a data no formato "DD MMM" da string ISO.
 * e.g. "2026-02-24T13:30:00.000Z" → "24 fev"
 */
export function formatApiDateShort(isoString: string): string {
    if (!isoString || isoString.length < 10) return '—';
    const month = parseInt(isoString.substring(5, 7), 10) - 1;
    const day = isoString.substring(8, 10);
    return `${day} ${MONTH_ABBR[month] ?? '?'}`;
}

/**
 * Formata data e hora da API no formato "DD MMM YYYY às HH:MM".
 */
export function formatApiDateTimeLong(isoString: string): string {
    if (!isoString || isoString.length < 16) return '—';
    return `${formatApiDateLong(isoString)} às ${formatApiTime(isoString)}`;
}

/** Converte string ISO da API para Date respeitando o sufixo Z nominal. Uso interno. */
function parseApiDate(isoString: string): Date {
    if (!isoString || typeof isoString !== 'string') {
        return new Date(isoString);
    }
    const trimmed = isoString.trim();
    const hasOffset = /[Zz]$/.test(trimmed) || /[+-]\d{2}:?\d{2}$/.test(trimmed);
    const normalized = hasOffset ? trimmed : `${trimmed}Z`;
    return new Date(normalized);
}

/**
 * Formata data/hora da API para exibição no fuso do usuário (ex.: "Hoje – 14:30", "Ontem – 09:00", "19/02 – 16:00").
 * Usado em Minha recepção (occurredAt).
 */
export function formatOccurredAt(isoString: string): string {
    try {
        const d = parseApiDate(isoString);
        const now = new Date();
        const sameDay = d.toDateString() === now.toDateString();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const isYesterday = d.toDateString() === yesterday.toDateString();
        const timeStr = d.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
        });
        if (sameDay) return `Hoje – ${timeStr}`;
        if (isYesterday) return `Ontem – ${timeStr}`;
        const dateStr = d.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
        });
        return `${dateStr} – ${timeStr}`;
    } catch {
        return '';
    }
}

/**
 * Formata um instante passado como "agora", "há X min" ou "há X h" (até 24h);
 * além disso, cai para `formatApiDateTimeLong`. Usado pra "Última sincronização".
 */
export function formatRelativeTime(isoString: string): string {
    if (!isoString) return '—';
    const then = parseApiDate(isoString).getTime();
    if (Number.isNaN(then)) return '—';
    const diffMs = Date.now() - then;
    const diffMin = Math.floor(diffMs / 60_000);
    if (diffMin < 1) return 'agora';
    if (diffMin < 60) return `há ${diffMin} min`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `há ${diffHours} h`;
    return formatApiDateTimeLong(isoString);
}
