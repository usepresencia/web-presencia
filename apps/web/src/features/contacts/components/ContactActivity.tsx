'use client';

import { DashboardLoading } from '@/components/layout/DashboardLoading';
import { Users } from 'lucide-react';
import { useRecentContacts } from '../api/useContacts';

export function ContactActivity() {
    const { data: contacts, isLoading } = useRecentContacts(5);

    if (isLoading) {
        return <DashboardLoading />;
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-[#261e19] dark:bg-[#201713]">
            <div className="mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-gray-700 dark:text-[#a8998a]" />
                <h3 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                    Contatos Recentes
                </h3>
            </div>
            <div className="space-y-4">
                {contacts?.map(contact => (
                    <div key={contact.id} className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-white font-semibold">
                            {contact.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-[#2e241f] dark:text-[#F6F2EE]">
                                {contact.name}
                            </h4>
                            <p className="text-sm text-gray-600 truncate dark:text-[#a8998a]">
                                <span className="mr-1">✉️</span>
                                {contact.email}
                            </p>
                        </div>
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                            {contact.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
