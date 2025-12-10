import { Bot, MessageSquare } from 'lucide-react';

export function ChatEmptyState() {
    return (
        <div className="flex h-full flex-col items-center justify-center bg-gray-50/50 dark:bg-[#201713]">
            <div className="flex flex-col items-center max-w-md text-center p-8">
                <div className="mb-6 rounded-2xl bg-orange-100 p-6">
                    <Bot className="h-10 w-10 text-orange-500" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                    NeuroFlow Assistant
                </h3>
                <p className="mb-8 text-sm text-gray-500 leading-relaxed max-w-xs dark:text-[#a8998a]">
                    Acompanhe seu gestor de agenda a trabalhar, preencher horarios e gerenciar seu
                    calendário.
                </p>
                <button className="inline-flex items-center gap-2 rounded-lg bg-[#271e19] px-6 py-2.5 text-sm font-medium text-[#a8998a] hover:bg-[#2d231d] transition-colors dark:bg-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#2d231d]">
                    <MessageSquare className="h-4 w-4" />
                    Iniciar conversa
                </button>
            </div>
        </div>
    );
}
