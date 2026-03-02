/**
 * Janela de chat do Presencia com listagem de mensagens e envio.
 *
 * @module ChatWindow
 * @author agendaflow.com.br
 */

'use client';

import type { ProfessionalContactDTO } from '@/lib/api-client';
import type { ConversationDetail } from '@/lib/api-client/conversation';
import { showToast } from '@/lib/errors/handler';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    CalendarPlus,
    CheckCheck,
    Edit,
    Link2,
    Mic,
    MoreVertical,
    Paperclip,
    Send,
    Smile,
    UserMinus,
    UserPlus,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '../_hooks/useChat';

interface ChatWindowProps {
    conversationId: string;
    /** Contato resolvido para exibir tags no header e habilitar ações do dropdown. */
    resolvedContact?: ProfessionalContactDTO | null;
    onNewAppointment?: () => void;
    onEditContact?: () => void;
    onInactivateContact?: () => void;
    onReactivateContact?: () => void;
    /** Abre o modal para cadastrar/vincular o contato da conversa na lista de contatos. */
    onLinkContact?: (payload: { name: string; phoneE164: string }) => void;
}

export function ChatWindow({
    conversationId,
    resolvedContact = null,
    onNewAppointment,
    onEditContact,
    onInactivateContact,
    onReactivateContact,
    onLinkContact,
}: ChatWindowProps) {
    const { messages, conversation, toggleAutoReply, sendMessage } = useChat(conversationId);
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (!inputValue.trim()) return;
        sendMessage.mutate(inputValue);
        setInputValue('');
    };

    if (!conversation) return null;

    const displayName =
        resolvedContact?.name?.trim() ||
        (conversation as ConversationDetail & { contactName?: string }).contactName ||
        conversation.clientIdentifier;
    const tags = resolvedContact?.tags ?? [];
    const hasContact = !!resolvedContact;
    const isInactive = resolvedContact?.stage === 'inactive';

    const headerTags = useMemo(() => {
        const list = [...tags];
        if (conversation.autoReplyEnabled) list.push('Presencia ativo');
        return list;
    }, [tags, conversation.autoReplyEnabled]);

    const dropdownOptions = useMemo(
        () => [
            ...(!hasContact
                ? [
                      {
                          label: 'Vincular contato',
                          onClick: () =>
                              onLinkContact?.({
                                  name: displayName,
                                  phoneE164: conversation.clientIdentifier,
                              }),
                          Icon: <Link2 className="h-4 w-4" />,
                          disabled: false,
                      },
                  ]
                : []),
            {
                label: 'Agendamento manual',
                onClick: () => {
                    if (!hasContact) {
                        showToast({
                            title: 'Contato não vinculado',
                            message: 'Vincule um contato para agendar.',
                            variant: 'warning',
                        });
                        return;
                    }
                    onNewAppointment?.();
                },
                Icon: <CalendarPlus className="h-4 w-4" />,
                disabled: false,
            },
            {
                label: 'Editar',
                onClick: () => {
                    if (!hasContact) {
                        showToast({
                            title: 'Contato não vinculado',
                            message: 'Vincule um contato para editar.',
                            variant: 'warning',
                        });
                        return;
                    }
                    onEditContact?.();
                },
                Icon: <Edit className="h-4 w-4" />,
                disabled: false,
            },
            isInactive
                ? {
                      label: 'Reativar contato',
                      onClick: () => {
                          if (!hasContact) {
                              showToast({
                                  title: 'Contato não vinculado',
                                  message: 'Vincule um contato para reativar.',
                                  variant: 'warning',
                              });
                              return;
                          }
                          onReactivateContact?.();
                      },
                      Icon: <UserPlus className="h-4 w-4" />,
                      disabled: false,
                  }
                : {
                      label: 'Inativar contato',
                      onClick: () => {
                          if (!hasContact) {
                              showToast({
                                  title: 'Contato não vinculado',
                                  message: 'Vincule um contato para inativar.',
                                  variant: 'warning',
                              });
                              return;
                          }
                          onInactivateContact?.();
                      },
                      Icon: <UserMinus className="h-4 w-4" />,
                      disabled: false,
                  },
        ],
        [
            hasContact,
            isInactive,
            displayName,
            conversation.clientIdentifier,
            onLinkContact,
            onNewAppointment,
            onEditContact,
            onInactivateContact,
            onReactivateContact,
        ],
    );

    const sameMinute = (a: { createdAt: string }, b: { createdAt: string }) =>
        format(new Date(a.createdAt), 'HH:mm') === format(new Date(b.createdAt), 'HH:mm');

    return (
        <div className="flex h-full flex-col bg-background">
            <header className="flex flex-shrink-0 items-center justify-between border-b border-border-light px-6 py-4 bg-card relative z-10 isolate">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-accent font-semibold">
                        {displayName.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-foreground truncate">{displayName}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {headerTags.length > 0 ? (
                                headerTags.map(tag => (
                                    <span
                                        key={tag}
                                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                            tag === 'Presencia ativo'
                                                ? 'bg-accent text-accent-foreground'
                                                : 'bg-muted text-foreground'
                                        }`}
                                    >
                                        {tag}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-muted-foreground">Sem tags</span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-muted-foreground relative z-20">
                    <DropdownMenu
                        triggerSize="icon"
                        hideChevron
                        triggerClassName="p-2 text-foreground hover:bg-primary hover:text-primary-foreground rounded-full transition-colors"
                        disabledOptionCursor="default"
                        options={dropdownOptions}
                    >
                        <MoreVertical className="h-5 w-5" />
                    </DropdownMenu>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6 scrollbar-none">
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        Sem mensagens
                    </div>
                ) : (
                    <div className="flex flex-col gap-y-1">
                        {messages.map((msg, index) => {
                            const isFromProfessional = msg.sender === 'professional';
                            const prev = messages[index - 1];
                            const next = messages[index + 1];
                            const sameSenderAsPrev = prev?.sender === msg.sender;
                            const sameSenderAsNext = next?.sender === msg.sender;
                            const isFirstInGroup = !sameSenderAsPrev;
                            const isLastInMinute =
                                !next ||
                                next.sender !== msg.sender ||
                                !sameMinute(msg, next);
                            const spacingClass = index === 0 ? '' : sameSenderAsPrev ? 'mt-1.5' : 'mt-6';

                            return (
                                <div
                                    key={msg.id}
                                    className={`flex w-full ${isFromProfessional ? 'justify-end' : 'justify-start'} ${spacingClass}`}
                                >
                                    <div
                                        className={`flex max-w-[70%] flex-col ${isFromProfessional ? 'items-end' : 'items-start'}`}
                                    >
                                        {isFirstInGroup && (
                                            <span className="mb-1 px-1 text-xs font-medium text-muted-foreground">
                                                {isFromProfessional ? 'Você' : displayName}
                                            </span>
                                        )}
                                        <div
                                            className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                                                isFromProfessional
                                                    ? 'rounded-tr-none bg-accent text-accent-foreground border border-primary/15'
                                                    : 'rounded-tl-none bg-card text-foreground border border-primary/15'
                                            }`}
                                        >
                                            {msg.contentText && (
                                                <p className="whitespace-pre-wrap break-words">{msg.contentText}</p>
                                            )}
                                            {msg.contentImageUrl && (
                                                <div className="mt-2">
                                                    <Image
                                                        src={msg.contentImageUrl}
                                                        alt=""
                                                        width={192}
                                                        height={192}
                                                        className="max-h-48 max-w-full rounded object-cover"
                                                        unoptimized
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        {isLastInMinute && (
                                            <div
                                                className={`mt-1 flex items-center gap-1 px-1 ${!isFromProfessional ? 'flex-row-reverse' : ''}`}
                                            >
                                                <span className="text-[10px] text-muted-foreground">
                                                    {format(new Date(msg.createdAt), 'HH:mm', { locale: ptBR })}
                                                </span>
                                                {isFromProfessional && (
                                                    <span title="Lida">
                                                        <CheckCheck className="h-3 w-3 text-info" />
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div ref={messagesEndRef} className="h-4" />
            </div>

            <div className="flex-shrink-0 border-t border-border-light bg-card p-4">
                <div className="mb-3 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => toggleAutoReply.mutate()}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                            conversation.autoReplyEnabled ? 'bg-accent' : 'bg-muted'
                        }`}
                    >
                        <span
                            className={`inline-block h-3 w-3 transform rounded-full bg-card transition-transform ${
                                conversation.autoReplyEnabled ? 'translate-x-5' : 'translate-x-1'
                            }`}
                        />
                    </button>
                    <span
                        className={`flex items-center gap-1.5 text-xs font-medium ${
                            conversation.autoReplyEnabled ? 'text-foreground' : 'text-muted-foreground'
                        }`}
                    >
                        {conversation.autoReplyEnabled && <span className="text-accent">⚡</span>}
                        Resposta automática
                    </span>
                </div>

                <div className="relative flex items-center gap-2 rounded-xl bg-muted p-2 ring-1 ring-transparent focus-within:ring-accent/20 focus-within:bg-card transition-all">
                    <button
                        type="button"
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Anexar"
                    >
                        <Paperclip className="h-5 w-5" />
                    </button>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        disabled={conversation.autoReplyEnabled}
                        placeholder={
                            conversation.autoReplyEnabled
                                ? 'Desative a resposta automática para digitar...'
                                : 'Digite uma mensagem...'
                        }
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-default"
                    />
                    <button
                        type="button"
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Emoji"
                    >
                        <Smile className="h-5 w-5" />
                    </button>
                    {inputValue ? (
                        <button
                            type="button"
                            onClick={handleSend}
                            className="rounded-lg bg-accent p-2 text-accent-foreground hover:opacity-90 transition-opacity shadow-sm"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Áudio"
                        >
                            <Mic className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
