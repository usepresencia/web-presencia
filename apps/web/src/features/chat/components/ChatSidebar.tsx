import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MessageSquare, Plus, Search } from 'lucide-react';
import { useConversations } from '../api/useChat';

interface ChatSidebarProps {
    selectedId: string | null;
    onSelect: (id: string) => void;
}

export function ChatSidebar({ selectedId, onSelect }: ChatSidebarProps) {
    const { data: conversations, isLoading, error } = useConversations();

    if (error) {
        return (
            <div className="flex h-full w-80 flex-col border-r border-gray-200 bg-white p-4 items-center justify-center dark:border-[#261e19] dark:bg-[#18181b]">
                <p className="text-sm text-red-500 text-center">Erro ao carregar conversas.</p>
                <p className="text-xs text-gray-400 mt-2 text-center">
                    Verifique se o backend está rodando.
                </p>
            </div>
        );
    }

    return (
        <div className="flex h-full w-80 flex-col border-r border-gray-200 bg-white dark:border-[#261e19] dark:bg-[#18181b]">
            <div className="p-4 border-b border-gray-100 dark:border-[#261e19]">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                        Conversas
                    </h2>
                    <button className="rounded-full bg-orange-500 p-1.5 text-white hover:bg-orange-600 transition-colors">
                        <Plus className="h-4 w-4" />
                    </button>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-[#a8998a]" />
                    <input
                        type="text"
                        placeholder="Buscar conversas..."
                        className="w-full rounded-lg bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none ring-1 ring-transparent focus:ring-orange-500/20 focus:bg-white transition-all dark:bg-[#271e19] dark:text-[#a8998a] dark:placeholder-gray-500 dark:focus:bg-[#271e19]"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="p-4 text-center text-sm text-gray-500">Carregando...</div>
                ) : conversations?.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <MessageSquare className="h-8 w-8 text-gray-300 mb-2" />
                        <p className="text-sm text-gray-500">Nenhuma conversa ainda</p>
                        <button className="mt-2 rounded-lg bg-[#271e19] px-4 py-2 text-xs font-medium text-[#a8998a] hover:bg-[#2d231d] transition-colors dark:bg-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#2d231d]">
                            Iniciar nova conversa
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50 dark:divide-[#261e19]">
                        {conversations?.map(conversation => (
                            <button
                                key={conversation.id}
                                onClick={() => onSelect(conversation.id)}
                                className={`w-full p-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-[#201713] ${
                                    selectedId === conversation.id
                                        ? 'bg-orange-50 border-l-4 border-orange-500 pl-[12px] dark:bg-orange-900/20'
                                        : 'pl-4'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium text-[#2e241f] truncate dark:text-[#F6F2EE]">
                                        {conversation.contactName || conversation.clientId}
                                    </span>
                                    <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                                        {format(new Date(conversation.lastMessageAt), 'HH:mm', {
                                            locale: ptBR,
                                        })}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 truncate dark:text-[#a8998a]">
                                    {/* TODO: Add last message preview to API */}
                                    {conversation.status === 'active' ? 'Online' : 'Arquivada'}
                                </p>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
