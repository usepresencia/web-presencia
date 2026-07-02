'use client';

import { ChatWindow } from '../../presencia/_components/ChatWindow';
import { useInternalConversation } from '../_hooks/useInternalConversation';

export function MinhaSecretariaContent() {
    const { data, isLoading, error } = useInternalConversation();

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground text-sm">Carregando secretária…</p>
            </div>
        );
    }

    if (error || !data?.conversationId) {
        return (
            <div className="flex h-full items-center justify-center">
                <p className="text-destructive text-sm">
                    Não foi possível iniciar a conversa. Tente novamente.
                </p>
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col">
            <ChatWindow
                conversationId={data.conversationId}
                secretaryName={data.profileName}
                hideAutoReplyToggle
                hideActions
            />
        </div>
    );
}
