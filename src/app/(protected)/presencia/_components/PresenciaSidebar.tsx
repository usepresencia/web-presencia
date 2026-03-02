/**
 * Sidebar do Presencia com lista de conversas e busca.
 *
 * @module PresenciaSidebar
 * @author agendaflow.com.br
 */

'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MessageSquare, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePresenciaConversations } from '../_hooks/usePresenciaConversations';
import type { ConversationListItem } from '@/lib/api-client/conversation';

interface PresenciaSidebarProps {
    selectedId: string | null;
    onSelect: (id: string) => void;
    onOpenNewConversation: () => void;
}

function normalizeForSearch(s: string): string {
    return s
        .toLowerCase()
        .normalize('NFD')
        .replace(/\u0300/g, '');
}

function filterAndSortConversations(
    list: ConversationListItem[],
    query: string,
): ConversationListItem[] {
    const q = query.trim();
    if (!q) return list;
    const normalizedQuery = normalizeForSearch(q);
    const filtered = list.filter(c => {
        const name = (c as { contactName?: string }).contactName ?? c.clientIdentifier;
        return normalizeForSearch(name).includes(normalizedQuery);
    });
    filtered.sort((a, b) => {
        const nameA = (a as { contactName?: string }).contactName ?? a.clientIdentifier;
        const nameB = (b as { contactName?: string }).contactName ?? b.clientIdentifier;
        const normA = normalizeForSearch(nameA);
        const normB = normalizeForSearch(nameB);
        const exactA = normA === normalizedQuery ? 0 : normA.startsWith(normalizedQuery) ? 1 : 2;
        const exactB = normB === normalizedQuery ? 0 : normB.startsWith(normalizedQuery) ? 1 : 2;
        if (exactA !== exactB) return exactA - exactB;
        return nameA.localeCompare(nameB);
    });
    return filtered;
}

export function PresenciaSidebar({ selectedId, onSelect, onOpenNewConversation }: PresenciaSidebarProps) {
    const { data: conversations = [], isLoading, error } = usePresenciaConversations();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredConversations = useMemo(
        () => filterAndSortConversations(conversations, searchQuery),
        [conversations, searchQuery],
    );

    if (error) {
        return (
            <div className="flex h-full w-80 flex-col border-r border-border-light bg-white p-4 items-center justify-center">
                <p className="text-sm text-destructive text-center">Erro ao carregar conversas.</p>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                    Verifique se o backend está rodando.
                </p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-80 flex-col border-r border-border-light bg-white">
            <div className="p-4 border-b border-border-light">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">
                        Conversas
                    </h2>
                    <button
                        type="button"
                        onClick={onOpenNewConversation}
                        className="rounded-full bg-primary-gradient p-1.5 text-white hover:opacity-90 transition-opacity"
                        aria-label="Nova conversa"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Buscar conversas..."
                        className="w-full rounded-lg bg-muted py-2 pl-9 pr-4 text-sm outline-none ring-1 ring-transparent focus:ring-accent/20 focus:bg-card transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">Carregando...</div>
                ) : conversations?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <MessageSquare className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">Nenhuma conversa ainda</p>
                        <button className="mt-2 rounded-lg bg-sidebar-accent px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-sidebar-accent transition-colors">
                            Iniciar nova conversa
                        </button>
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                        Nenhuma conversa encontrada para &quot;{searchQuery}&quot;
                    </div>
                ) : (
                    <div className="divide-y divide-border-light px-3 py-2">
                        {filteredConversations.map(conversation => {
                            const isSelected = selectedId === conversation.id;
                            const hasAutoReply = conversation.autoReplyEnabled !== false;
                            const displayName = (conversation as { contactName?: string }).contactName ?? conversation.clientIdentifier;
                            return (
                                <button
                                    key={conversation.id}
                                    onClick={() => onSelect(conversation.id)}
                                    className={`w-full p-4 text-left rounded-xl transition-colors hover:bg-muted flex flex-col ${
                                        isSelected
                                            ? hasAutoReply
                                                ? 'border-b-2 border-b-accent border-l-4 border-l-accent pl-[12px]'
                                                : 'border-b-2 border-b-primary border-l-4 border-l-primary pl-[12px]'
                                            : ''
                                    } ${
                                        isSelected
                                            ? hasAutoReply
                                                ? 'bg-secondary'
                                                : 'bg-primary/5'
                                            : ''
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-foreground truncate">
                                            {displayName}
                                        </span>
                                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                            {format(
                                                new Date(conversation.lastMessageAt ?? conversation.updatedAt),
                                                'HH:mm',
                                                { locale: ptBR },
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 min-h-[20px]">
                                        <p className="text-sm text-muted-foreground truncate flex-1 min-w-0">
                                            {conversation.lastMessagePreview ?? '—'}
                                        </p>
                                        {!hasAutoReply && (
                                            <span className="shrink-0 inline-flex items-center text-[10px] font-medium uppercase tracking-wide rounded bg-primary text-primary-foreground px-2 py-1">
                                                Presencia Inativo
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
