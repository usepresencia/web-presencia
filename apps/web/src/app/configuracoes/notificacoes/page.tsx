'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Bell, Calendar, MessageSquare } from 'lucide-react';

export default function NotificacoesPage() {
    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div>
                        <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                            Configurações de Notificação
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                            Configure como você recebe lembretes e notificações
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="mx-auto max-w-3xl">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                            <div className="space-y-4">
                                {/* Event Confirmation Reminders */}
                                <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-[#271e19] dark:bg-[#271e19]">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                                            <Calendar className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                Lembretes de Confirmação de Evento
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-600 dark:text-[#a8998a]">
                                                Enviar lembretes para confirmar eventos próximos
                                            </p>
                                        </div>
                                    </div>
                                    <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]">
                                        Configurar
                                    </button>
                                </div>

                                {/* Follow-Up Notifications */}
                                <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-[#271e19] dark:bg-[#271e19]">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                                            <MessageSquare className="h-5 w-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                Notificações de Follow-Up
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-600 dark:text-[#a8998a]">
                                                Receba notificações sobre follow-ups pendentes
                                            </p>
                                        </div>
                                    </div>
                                    <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]">
                                        Configurar
                                    </button>
                                </div>

                                {/* Event Status Changes */}
                                <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-[#271e19] dark:bg-[#271e19]">
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                                            <Bell className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                Mudanças de Status de Evento
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-600 dark:text-[#a8998a]">
                                                Receba atualizações quando o status do evento mudar
                                            </p>
                                        </div>
                                    </div>
                                    <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]">
                                        Configurar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
