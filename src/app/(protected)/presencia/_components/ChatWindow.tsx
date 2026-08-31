/**
 * Janela de chat do Presencia com listagem de mensagens e envio.
 *
 * @module ChatWindow
 * @author presencia.com.br
 */

'use client';

import type { ProfessionalContactDTO } from '@/api/contacts';
import type { ConversationDetail } from '@/api/conversations';
import { handleError, normalizeErrorMessage, showToast } from '@/lib/errors/handler';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { DropdownMenu } from '@/lib/ui/dropdown-menu';
import { format, isSameDay, isToday, isYesterday } from 'date-fns';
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
    Trash2,
    UserMinus,
    UserPlus,
    X,
} from 'lucide-react';
import Image from 'next/image';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useChat } from '../_hooks/useChat';
import { ChatTemplateSelector } from './ChatTemplateSelector';
import { EscalationResolveToggle } from './EscalationResolveToggle';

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
    /** Chamado após apagar a conversa com sucesso — o pai deve desselecioná-la. */
    onConversationDeleted?: () => void;
}

/** "Hoje" / "Ontem" / "15 de agosto" (ou com ano quando é de um ano diferente do atual). */
function formatDayDivider(date: Date): string {
    if (isToday(date)) return 'Hoje';
    if (isYesterday(date)) return 'Ontem';
    const sameYear = date.getFullYear() === new Date().getFullYear();
    return format(date, sameYear ? "d 'de' MMMM" : "d 'de' MMMM 'de' yyyy", { locale: ptBR });
}

export function ChatWindow({
    conversationId,
    resolvedContact = null,
    onNewAppointment,
    onEditContact,
    onInactivateContact,
    onReactivateContact,
    onLinkContact,
    onConversationDeleted,
}: ChatWindowProps) {
    const {
        messages,
        conversation,
        isLoadingConversation,
        isErrorConversation,
        conversationError,
        refetchConversation,
        toggleAutoReply,
        deleteConversation,
        sendMessage,
    } = useChat(conversationId);
    const [inputValue, setInputValue] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [quotedMessage, setQuotedMessage] = useState<{
        id: string;
        senderLabel: string;
        preview: string;
    } | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // `conversation` também é dependência: enquanto ele carrega, o componente
    // retorna null (abaixo) e messagesEndRef não existe — se `messages` chegasse
    // primeiro, este efeito rodava com a ref desmontada e nunca mais disparava.
    useEffect(() => {
        scrollToBottom();
    }, [messages, conversation]);

    // O ChatWindow não é remontado ao trocar de conversa (mesmo padrão de
    // `inputValue`) — sem isto, uma citação aberta na conversa anterior
    // vazaria pra próxima e enviaria um replyToMessageId de outro chat.
    useEffect(() => {
        setQuotedMessage(null);
    }, [conversationId]);

    const handleSend = () => {
        if (!inputValue.trim()) return;
        sendMessage.mutate({ content: inputValue, replyToMessageId: quotedMessage?.id });
        setInputValue('');
        setQuotedMessage(null);
    };

    const handleDeleteConversation = async () => {
        try {
            await deleteConversation.mutateAsync();
            showToast({
                title: 'Conversa apagada',
                message: 'A conversa foi removida da sua lista.',
                variant: 'success',
            });
            onConversationDeleted?.();
        } catch (err) {
            handleError(err, {
                toast: true,
                message: 'Não foi possível apagar a conversa.',
            });
        }
    };

    const handleSendTemplate = (payload: {
        templateName: string;
        templateLanguage: string;
        content: string;
    }) => {
        sendMessage.mutate(payload);
        setQuotedMessage(null);
    };

    if (isLoadingConversation && !conversation) {
        return (
            <div className="flex flex-1 items-center justify-center">
                <div className="border-primary h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
            </div>
        );
    }

    if (isErrorConversation || !conversation) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
                <p className="text-muted-foreground text-center">
                    {normalizeErrorMessage(conversationError) ??
                        'Não foi possível carregar esta conversa.'}
                </p>
                <button
                    type="button"
                    onClick={() => refetchConversation()}
                    className="bg-primary-gradient text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
                >
                    Tentar novamente
                </button>
            </div>
        );
    }

    const isWindowExpired =
        !!conversation.windowExpiresAt && new Date(conversation.windowExpiresAt) < new Date();

    const displayName =
        resolvedContact?.name?.trim() ||
        (conversation as ConversationDetail & { contactName?: string }).contactName ||
        conversation.clientIdentifier;
    const tags = resolvedContact?.tags ?? [];
    const hasContact = !!resolvedContact;
    const isInactive = resolvedContact?.stage === 'inactive';

    const isEscalated = conversation.autoReplyEnabled && conversation.presenciaEnabled === false;

    const headerTags = (() => {
        const list = [...tags];
        if (conversation.autoReplyEnabled && !isEscalated) list.push('Presencia ativo');
        return list;
    })();

    const dropdownOptions = [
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
        {
            label: 'Apagar conversa',
            onClick: () => setShowDeleteConfirm(true),
            Icon: <Trash2 className="h-4 w-4" />,
            disabled: false,
        },
    ];

    const sameMinute = (a: { createdAt: string }, b: { createdAt: string }) =>
        format(new Date(a.createdAt), 'HH:mm') === format(new Date(b.createdAt), 'HH:mm');

    return (
        <div className="bg-background flex h-full flex-col">
            <header className="border-border-light bg-card relative isolate z-10 flex shrink-0 items-center justify-between border-b px-6 py-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="bg-secondary text-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold">
                        {displayName.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-foreground truncate font-semibold">{displayName}</h3>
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
                                <span className="text-muted-foreground text-xs">Sem tags</span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="text-muted-foreground relative z-20 flex shrink-0 items-center gap-2">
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

            <div className="bg-muted/30 scrollbar-none flex-1 overflow-y-auto p-6">
                {messages.length === 0 ? (
                    <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                        Sem mensagens
                    </div>
                ) : (
                    <div className="flex flex-col gap-y-1">
                        {messages.map((msg, index) => {
                            const isOutgoing =
                                msg.sender === 'professional' || msg.sender === 'presencia';
                            const senderLabel =
                                msg.sender === 'professional'
                                    ? 'Você'
                                    : msg.sender === 'presencia'
                                      ? 'Presencia'
                                      : displayName;
                            const prev = messages[index - 1];
                            const next = messages[index + 1];
                            const sameSenderAsPrev = prev?.sender === msg.sender;
                            const isFirstInGroup = !sameSenderAsPrev;
                            const isLastInMinute =
                                !next || next.sender !== msg.sender || !sameMinute(msg, next);
                            const showDayDivider =
                                !prev ||
                                !isSameDay(new Date(prev.createdAt), new Date(msg.createdAt));
                            const spacingClass = showDayDivider
                                ? ''
                                : sameSenderAsPrev
                                  ? 'mt-1.5'
                                  : 'mt-6';

                            return (
                                <Fragment key={msg.id}>
                                    {showDayDivider && (
                                        <div
                                            className={`flex items-center justify-center ${index === 0 ? '' : 'mt-6'} mb-2`}
                                        >
                                            <span className="bg-muted text-muted-foreground rounded-full px-3 py-1 text-xs font-medium">
                                                {formatDayDivider(new Date(msg.createdAt))}
                                            </span>
                                        </div>
                                    )}
                                    <div
                                        className={`group flex w-full ${isOutgoing ? 'justify-end' : 'justify-start'} ${spacingClass}`}
                                    >
                                        <div
                                            className={`flex max-w-[70%] flex-col ${isOutgoing ? 'items-end' : 'items-start'}`}
                                        >
                                            {isFirstInGroup && (
                                                <span className="text-muted-foreground mb-1 px-1 text-xs font-medium">
                                                    {senderLabel}
                                                </span>
                                            )}
                                            <div
                                                className={`relative rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                                                    isOutgoing
                                                        ? 'bg-accent text-accent-foreground border-primary/15 rounded-tr-none border'
                                                        : 'bg-card text-foreground border-primary/15 rounded-tl-none border'
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setQuotedMessage({
                                                            id: msg.id,
                                                            senderLabel,
                                                            preview:
                                                                msg.contentText.length > 60
                                                                    ? `${msg.contentText.slice(0, 60)}...`
                                                                    : msg.contentText,
                                                        })
                                                    }
                                                    className={`bg-card text-muted-foreground hover:text-accent absolute top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 ${
                                                        isOutgoing ? '-left-9' : '-right-9'
                                                    }`}
                                                    aria-label="Responder"
                                                >
                                                    <svg
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                    >
                                                        <path d="M9 14 4 9l5-5" />
                                                        <path d="M4 9h11a5 5 0 0 1 5 5v2" />
                                                    </svg>
                                                </button>
                                                {msg.replyTo && (
                                                    <div
                                                        className={`mb-1.5 flex items-start gap-1.5 rounded-lg px-2 py-1.5 text-xs shadow-sm ${
                                                            isOutgoing
                                                                ? 'bg-card text-foreground'
                                                                : 'bg-muted text-foreground'
                                                        }`}
                                                    >
                                                        <svg
                                                            className="text-accent mt-0.5 shrink-0"
                                                            width="13"
                                                            height="13"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2.2"
                                                        >
                                                            <path d="M9 14 4 9l5-5" />
                                                            <path d="M4 9h11a5 5 0 0 1 5 5v2" />
                                                        </svg>
                                                        <div className="min-w-0">
                                                            <span className="text-accent block font-semibold">
                                                                {msg.replyTo.senderLabel ===
                                                                'client'
                                                                    ? displayName
                                                                    : msg.replyTo.senderLabel ===
                                                                        'presencia'
                                                                      ? 'Presencia'
                                                                      : 'Você'}
                                                            </span>
                                                            <span className="text-muted-foreground block overflow-hidden text-ellipsis whitespace-nowrap">
                                                                {msg.replyTo.preview}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                                {msg.contentText && (
                                                    <p className="wrap-break-words whitespace-pre-wrap">
                                                        {msg.contentText}
                                                    </p>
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
                                                    className={`mt-1 flex items-center gap-1 px-1 ${!isOutgoing ? 'flex-row-reverse' : ''}`}
                                                >
                                                    <span className="text-muted-foreground text-[10px]">
                                                        {format(new Date(msg.createdAt), 'HH:mm', {
                                                            locale: ptBR,
                                                        })}
                                                    </span>
                                                    {isOutgoing && (
                                                        <span title="Lida">
                                                            <CheckCheck className="text-info h-3 w-3" />
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </Fragment>
                            );
                        })}
                    </div>
                )}
                <div ref={messagesEndRef} className="h-4" />
            </div>

            <div className="border-border-light bg-card shrink-0 border-t p-4">
                {quotedMessage && (
                    <div className="bg-muted mb-2 flex items-center justify-between rounded-lg px-3 py-2 text-xs">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                            <svg
                                className="text-accent shrink-0"
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                            >
                                <path d="M9 14 4 9l5-5" />
                                <path d="M4 9h11a5 5 0 0 1 5 5v2" />
                            </svg>
                            <span className="text-accent font-semibold">
                                Respondendo {quotedMessage.senderLabel}
                            </span>
                            <span className="text-muted-foreground overflow-hidden text-ellipsis whitespace-nowrap">
                                {quotedMessage.preview}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setQuotedMessage(null)}
                            className="text-muted-foreground hover:text-foreground shrink-0"
                            aria-label="Cancelar citação"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}
                <div className="mb-3 flex items-center gap-2">
                    {(() => {
                        if (isEscalated && conversation.activeEscalationId) {
                            return (
                                <EscalationResolveToggle
                                    conversationId={conversation.id}
                                    activeEscalationId={conversation.activeEscalationId}
                                    escalationReplied={conversation.escalationReplied}
                                />
                            );
                        }

                        // Fallback de segurança: conversa marcada como escalada mas sem
                        // EscalationLog ativa vinculada (dado inconsistente). Mantém o
                        // comportamento travado que existia antes desta task, em vez de
                        // cair no toggle normal habilitado.
                        if (isEscalated) {
                            return (
                                <>
                                    <button
                                        type="button"
                                        disabled
                                        className="focus:ring-accent bg-warning relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        <span className="bg-card inline-block h-3 w-3 translate-x-5 transform rounded-full transition-transform" />
                                    </button>
                                    <span className="text-warning flex items-center gap-1.5 text-xs font-medium">
                                        ⚠️ Aguardando supervisor
                                    </span>
                                </>
                            );
                        }

                        const toggleColorClass = conversation.autoReplyEnabled
                            ? 'bg-accent'
                            : 'bg-muted';
                        const labelColorClass = conversation.autoReplyEnabled
                            ? 'text-foreground'
                            : 'text-muted-foreground';
                        return (
                            <>
                                <button
                                    type="button"
                                    onClick={() => toggleAutoReply.mutate()}
                                    className={`focus:ring-accent relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none ${toggleColorClass}`}
                                >
                                    <span
                                        className={`bg-card inline-block h-3 w-3 transform rounded-full transition-transform ${
                                            conversation.autoReplyEnabled
                                                ? 'translate-x-5'
                                                : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                                <span
                                    className={`flex items-center gap-1.5 text-xs font-medium ${labelColorClass}`}
                                >
                                    {conversation.autoReplyEnabled && (
                                        <span className="text-accent">⚡</span>
                                    )}
                                    Resposta automática
                                </span>
                            </>
                        );
                    })()}
                </div>

                <div className="bg-muted focus-within:ring-accent/20 focus-within:bg-card relative flex items-center gap-2 rounded-xl p-2 ring-1 ring-transparent transition-all">
                    <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground p-2 transition-colors"
                        aria-label="Anexar"
                    >
                        <Paperclip className="h-5 w-5" />
                    </button>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        disabled={
                            (conversation.autoReplyEnabled && !isEscalated) || isWindowExpired
                        }
                        placeholder={
                            isWindowExpired
                                ? 'Janela de 24h expirada. Envie um template para reabrir a conversa.'
                                : isEscalated
                                  ? 'Aguardando supervisor. Digite para assumir a conversa manualmente...'
                                  : conversation.autoReplyEnabled
                                    ? 'Desative a resposta automática para digitar...'
                                    : 'Digite uma mensagem...'
                        }
                        className="placeholder:text-muted-foreground flex-1 bg-transparent text-sm outline-none disabled:cursor-default"
                    />
                    {!isWindowExpired && (
                        <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground p-2 transition-colors"
                            aria-label="Emoji"
                        >
                            <Smile className="h-5 w-5" />
                        </button>
                    )}
                    {isWindowExpired ? (
                        <ChatTemplateSelector
                            onSend={handleSendTemplate}
                            disabled={sendMessage.isPending}
                        />
                    ) : inputValue ? (
                        <button
                            type="button"
                            onClick={handleSend}
                            className="bg-accent text-accent-foreground rounded-lg p-2 shadow-sm transition-opacity hover:opacity-90"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground p-2 transition-colors"
                            aria-label="Áudio"
                        >
                            <Mic className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>

            <ConfirmationDialog
                open={showDeleteConfirm}
                onOpenChange={setShowDeleteConfirm}
                title="Apagar conversa?"
                description="A conversa some da sua lista, mas o histórico é preservado — se o cliente escrever de novo, ela volta a aparecer."
                confirmLabel="Apagar"
                cancelLabel="Cancelar"
                onConfirm={handleDeleteConversation}
                variant="destructive"
                icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
            />
        </div>
    );
}
