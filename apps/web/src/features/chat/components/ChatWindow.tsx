import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CheckCheck, Mic, MoreVertical, Paperclip, Phone, Send, Smile, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useChat } from '../api/useChat';

interface ChatWindowProps {
    conversationId: string;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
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

    return (
        <div className="flex h-full flex-col bg-white dark:bg-[#201713]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 dark:border-[#261e19]">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-semibold">
                        {conversation.contactName?.substring(0, 2).toUpperCase() ||
                            conversation.clientId.substring(0, 2)}
                    </div>
                    <div>
                        <h3 className="font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                            {conversation.contactName || conversation.clientId}
                        </h3>
                        <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                            <span className="text-xs text-green-600 font-medium dark:text-[#a8998a]">
                                Online
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                    <button className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                        <Phone className="h-5 w-5" />
                    </button>
                    <button className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                        <Video className="h-5 w-5" />
                    </button>
                    <button className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                        <MoreVertical className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-gray-50/30 p-6 space-y-6 dark:bg-[#201713]">
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        Sem mensagens
                    </div>
                ) : (
                    messages.map(msg => {
                        const isFromEstablishment = msg.sender === 'assistant';
                        return (
                            <div
                                key={msg.id}
                                className={`flex w-full ${isFromEstablishment ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`flex max-w-[70%] flex-col ${isFromEstablishment ? 'items-end' : 'items-start'}`}
                                >
                                    <div
                                        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                                            isFromEstablishment
                                                ? 'bg-[#18181b] text-[#a8998a] rounded-tr-none dark:bg-[#18181b] dark:text-[#a8998a]'
                                                : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none dark:bg-[#271e19] dark:text-[#a8998a] dark:border-[#261e19]'
                                        }`}
                                    >
                                        {msg.content}
                                    </div>
                                    <div className="mt-1 flex items-center gap-1 px-1">
                                        <span className="text-[10px] text-gray-400">
                                            {format(new Date(msg.createdAt), 'HH:mm', {
                                                locale: ptBR,
                                            })}
                                        </span>
                                        {isFromEstablishment && (
                                            <span title="Lida">
                                                <CheckCheck className="h-3 w-3 text-blue-500" />
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 bg-white p-4 dark:border-[#261e19] dark:bg-[#201713]">
                <div className="mb-3 flex items-center gap-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() =>
                                toggleAutoReply.mutate({ enabled: !conversation.autoReplyEnabled })
                            }
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
                                conversation.autoReplyEnabled ? 'bg-orange-500' : 'bg-gray-200'
                            }`}
                        >
                            <span
                                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                                    conversation.autoReplyEnabled
                                        ? 'translate-x-5'
                                        : 'translate-x-1'
                                }`}
                            />
                        </button>
                        <span
                            className={`flex items-center gap-1.5 text-xs font-medium ${conversation.autoReplyEnabled ? 'text-gray-700' : 'text-gray-500'}`}
                        >
                            {conversation.autoReplyEnabled && (
                                <span className="text-orange-500">⚡</span>
                            )}
                            Resposta automática
                        </span>
                    </div>
                </div>

                <div className="relative flex items-center gap-2 rounded-xl bg-gray-50 p-2 ring-1 ring-transparent focus-within:ring-orange-500/20 focus-within:bg-white transition-all dark:bg-[#271e19] dark:focus-within:bg-[#271e19]">
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors dark:text-[#a8998a] dark:hover:text-[#a8998a]/80">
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
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400 disabled:cursor-not-allowed dark:text-[#a8998a] dark:placeholder-gray-500"
                    />
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors dark:text-[#a8998a] dark:hover:text-[#a8998a]/80">
                        <Smile className="h-5 w-5" />
                    </button>
                    {inputValue ? (
                        <button
                            onClick={handleSend}
                            className="rounded-lg bg-orange-500 p-2 text-white hover:bg-orange-600 transition-colors shadow-sm"
                        >
                            <Send className="h-4 w-4" />
                        </button>
                    ) : (
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors dark:text-[#a8998a] dark:hover:text-[#a8998a]/80">
                            <Mic className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
