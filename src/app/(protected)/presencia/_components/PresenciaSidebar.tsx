/**
 * Sidebar do Presencia com lista de conversas e busca.
 *
 * @module PresenciaSidebar
 * @author presencia.com.br
 */

'use client';

import type { ConversationListItem } from '@/api/conversations';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MessageSquare, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { usePresenciaConversations } from '../_hooks/usePresenciaConversations';

interface PresenciaSidebarProps {
    selectedId: string | null;
    onSelect: (id: string) => void;
    onOpenNewConversation: () => void;
    /** Nome do contato vinculado, indexado por conversationId (quando dispon\u00edvel). */
    contactNames?: Map<string, string>;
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
    contactNames: Map<string, string>,
): ConversationListItem[] {
    const nameFor = (c: ConversationListItem) => contactNames.get(c.id) ?? c.clientIdentifier;
    const q = query.trim();
    if (!q) return list;
    const normalizedQuery = normalizeForSearch(q);
    const filtered = list.filter(c => normalizeForSearch(nameFor(c)).includes(normalizedQuery));
    filtered.sort((a, b) => {
        const nameA = nameFor(a);
        const nameB = nameFor(b);
        const normA = normalizeForSearch(nameA);
        const normB = normalizeForSearch(nameB);
        const exactA = normA === normalizedQuery ? 0 : normA.startsWith(normalizedQuery) ? 1 : 2;
        const exactB = normB === normalizedQuery ? 0 : normB.startsWith(normalizedQuery) ? 1 : 2;
        if (exactA !== exactB) return exactA - exactB;
        return nameA.localeCompare(nameB);
    });
    return filtered;
}

const EMPTY_CONTACT_NAMES = new Map<string, string>();

export function PresenciaSidebar({
    selectedId,
    onSelect,
    onOpenNewConversation,
    contactNames = EMPTY_CONTACT_NAMES,
}: PresenciaSidebarProps) {
    const { data: conversations = [], isLoading, error } = usePresenciaConversations();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredConversations = useMemo(
        () => filterAndSortConversations(conversations, searchQuery, contactNames),
        [conversations, searchQuery, contactNames],
    );

    if (error) {
        return (
            <div className="border-border-light bg-card flex h-full w-80 flex-col items-center justify-center border-r p-4">
                <p className="text-destructive text-center text-sm">Erro ao carregar conversas.</p>
                <p className="text-muted-foreground mt-2 text-center text-xs">
                    Verifique se o backend está rodando.
                </p>
            </div>
        );
    }

    return (
        <div className="border-border-light bg-card flex h-full w-80 flex-col border-r">
            <div className="border-border-light border-b p-4">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-foreground text-lg font-semibold">Conversas</h2>
                    <button
                        type="button"
                        onClick={onOpenNewConversation}
                        className="bg-primary-gradient text-primary-foreground rounded-full p-1.5 transition-opacity hover:opacity-90"
                        aria-label="Nova conversa"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
                <div className="relative">
                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Buscar conversas..."
                        className="bg-muted focus:ring-accent/20 focus:bg-card w-full rounded-lg py-2 pr-4 pl-9 text-sm ring-1 ring-transparent transition-all outline-none"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="text-muted-foreground p-4 text-center text-sm">
                        Carregando...
                    </div>
                ) : conversations?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <MessageSquare className="text-muted-foreground mb-2 h-8 w-8" />
                        <p className="text-muted-foreground text-sm">Nenhuma conversa ainda</p>
                        <button className="bg-sidebar-accent text-muted-foreground hover:bg-sidebar-accent mt-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors">
                            Iniciar nova conversa
                        </button>
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="text-muted-foreground p-4 text-center text-sm">
                        Nenhuma conversa encontrada para &quot;{searchQuery}&quot;
                    </div>
                ) : (
                    <div className="divide-border-light divide-y px-3 py-2">
                        {filteredConversations.map(conversation => {
                            const isSelected = selectedId === conversation.id;
                            const isEscalated =
                                conversation.autoReplyEnabled !== false &&
                                conversation.presenciaEnabled === false;
                            const hasAutoReply = conversation.autoReplyEnabled !== false;
                            const displayName =
                                contactNames.get(conversation.id) ?? conversation.clientIdentifier;
                            return (
                                <button
                                    key={conversation.id}
                                    onClick={() => onSelect(conversation.id)}
                                    className={`hover:bg-muted flex w-full flex-col rounded-xl p-4 text-left transition-colors ${
                                        isSelected
                                            ? isEscalated
                                                ? 'border-b-warning border-l-warning border-b-2 border-l-4 pl-3'
                                                : hasAutoReply
                                                  ? 'border-b-accent border-l-accent border-b-2 border-l-4 pl-3'
                                                  : 'border-b-primary border-l-primary border-b-2 border-l-4 pl-3'
                                            : ''
                                    } ${
                                        isSelected
                                            ? hasAutoReply
                                                ? 'bg-secondary'
                                                : 'bg-primary/5'
                                            : ''
                                    }`}
                                >
                                    <div className="mb-1 flex items-center justify-between">
                                        <span className="text-foreground truncate font-medium">
                                            {displayName}
                                        </span>
                                        <span className="text-muted-foreground ml-2 text-xs whitespace-nowrap">
                                            {format(
                                                new Date(
                                                    conversation.lastMessageAt ??
                                                        conversation.updatedAt,
                                                ),
                                                'HH:mm',
                                                { locale: ptBR },
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex min-h-5 items-center justify-between gap-2">
                                        <p className="text-muted-foreground min-w-0 flex-1 truncate text-sm">
                                            {conversation.lastMessagePreview ?? '—'}
                                        </p>
                                        {!hasAutoReply && (
                                            <span className="bg-primary text-primary-foreground inline-flex shrink-0 items-center rounded px-2 py-1 text-[10px] font-medium tracking-wide uppercase">
                                                Presencia Inativo
                                            </span>
                                        )}
                                        {isEscalated && (
                                            <span className="bg-warning text-warning-foreground inline-flex shrink-0 items-center rounded px-2 py-1 text-[10px] font-medium tracking-wide uppercase">
                                                Aguardando supervisor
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
