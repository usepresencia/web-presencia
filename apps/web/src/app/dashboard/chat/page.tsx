'use client';

import { ChatEmptyState } from '@/features/chat/components/ChatEmptyState';
import { ChatSidebar } from '@/features/chat/components/ChatSidebar';
import { ChatWindow } from '@/features/chat/components/ChatWindow';
import { useState } from 'react';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function ChatPage() {
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="p-4 h-full">
                    <div className="flex h-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                        <ChatSidebar
                            selectedId={selectedConversationId}
                            onSelect={setSelectedConversationId}
                        />
                        <div className="flex-1 bg-gray-50">
                            {selectedConversationId ? (
                                <ChatWindow conversationId={selectedConversationId} />
                            ) : (
                                <ChatEmptyState />
                            )}
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
