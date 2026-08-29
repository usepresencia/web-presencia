/**
 * Dropdown pra trocar de número WhatsApp quando o tenant tem mais de uma
 * conexão. Substitui a sidebar antiga — só renderiza algo com 2+ conexões.
 *
 * @module WhatsAppConnectionSelector
 * @author presencia.com.br
 */
'use client';

import type { WhatsAppConnectionListItem } from '@/api/whatsapp';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { ChevronDown } from 'lucide-react';

interface WhatsAppConnectionSelectorProps {
    connections: WhatsAppConnectionListItem[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}

export function WhatsAppConnectionSelector({
    connections,
    selectedId,
    onSelect,
}: WhatsAppConnectionSelectorProps) {
    if (connections.length < 2) return null;

    const selected = connections.find(c => c.id === selectedId) ?? connections[0];

    return (
        <DropdownMenu
            hideChevron
            triggerSize="default"
            triggerClassName="border-primary/15 text-foreground hover:bg-muted hover:text-foreground rounded-lg border px-3 py-1.5"
            options={connections.map(c => ({
                label: c.displayName ?? c.phoneNumberMasked ?? c.id,
                onClick: () => onSelect(c.id),
            }))}
        >
            <span className="flex items-center gap-1.5 text-sm font-medium">
                {selected.displayName ?? selected.phoneNumberMasked}
                <ChevronDown className="h-3.5 w-3.5" />
            </span>
        </DropdownMenu>
    );
}
