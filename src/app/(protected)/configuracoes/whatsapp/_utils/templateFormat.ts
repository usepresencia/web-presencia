/**
 * Metadados de categoria e parsing de variáveis de template WhatsApp,
 * compartilhados entre o modal de criação/edição e a lista.
 *
 * @module templateFormat
 * @author presencia.com.br
 */
import { Info, KeyRound, Megaphone } from 'lucide-react';

export type TemplateCategory = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';

export const TEMPLATE_CATEGORY_ORDER: TemplateCategory[] = [
    'MARKETING',
    'UTILITY',
    'AUTHENTICATION',
];

export const TEMPLATE_CATEGORY_META: Record<
    TemplateCategory,
    { label: string; Icon: typeof Megaphone; tone: string }
> = {
    MARKETING: { label: 'Marketing', Icon: Megaphone, tone: 'bg-primary/15 text-primary' },
    UTILITY: { label: 'Utilidade', Icon: Info, tone: 'bg-info-muted text-info' },
    AUTHENTICATION: {
        label: 'Autenticação',
        Icon: KeyRound,
        tone: 'bg-success-muted text-success',
    },
};

/** Extrai os números das variáveis {{n}} detectadas no corpo, em ordem crescente e sem repetição. */
export function extractTemplateVariables(text: string | null | undefined): number[] {
    if (!text) return [];
    const found = new Set<number>();
    for (const match of text.matchAll(/\{\{(\d+)\}\}/g)) {
        found.add(Number(match[1]));
    }
    return Array.from(found).sort((a, b) => a - b);
}
