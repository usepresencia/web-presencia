/**
 * Normaliza número de telefone para formato padrão E.164 com 9 para móvel brasileiro
 *
 * @module normalize
 * @author agendaflow.com.br
 */

/**
 * Normaliza número de telefone para formato padrão E.164 com 9 para móvel brasileiro
 *
 * Exemplos:
 * +554588383189      → +5545988383189
 * +5545988383189     → +5545988383189
 * 5545988383189      → +5545988383189
 * (45) 98838-3189    → +5545988383189
 */
export function normalizePhoneNumber(phone: string | null | undefined): string {
    if (!phone) return '';

    // Remove caracteres não-numéricos
    const digits = phone.replace(/\D/g, '');

    // Sem dígitos válidos
    if (!digits) return '';

    // Se tem menos de 10 dígitos, retornar como está
    if (digits.length < 10) return digits;

    // Se tem exatamente 10 dígitos (fixo brasileiro), adicionar 55
    if (digits.length === 10) {
        return `+55${digits}`;
    }

    // Se tem 11 dígitos (móvel brasileiro), adicionar 55
    if (digits.length === 11) {
        return `+55${digits}`;
    }

    // Se tem 12 dígitos (móvel com 55 na frente, sem 9)
    // +55 45 8838-3189 → 554588383189 (12 dígitos)
    if (digits.length === 12 && digits.startsWith('55')) {
        const areaCode = digits.substring(2, 4); // 45
        const firstDigit = digits[4]; // 8
        const rest = digits.substring(4); // 8838-3189

        // Se não tem 9, adicionar
        if (firstDigit !== '9') {
            return `+55${areaCode}9${rest}`;
        }
        return `+${digits}`;
    }

    // Se tem 13 dígitos (móvel com 55 na frente, com 9)
    // +55 45 9 8838-3189 → 5545988383189 (13 dígitos) - já está correto
    if (digits.length === 13 && digits.startsWith('55')) {
        return `+${digits}`;
    }

    // Fallback: retornar com + se não tiver
    if (digits.startsWith('55')) {
        return `+${digits}`;
    }
    return `+55${digits}`;
}

/**
 * Compara dois números de telefone normalizando ambos
 */
export function arePhoneNumbersEqual(phone1: string | null, phone2: string | null): boolean {
    return normalizePhoneNumber(phone1) === normalizePhoneNumber(phone2);
}
