'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Bell, Calendar, Check, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ConfiguracoesPage() {
    const router = useRouter();

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div>
                        <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                            Configurações
                        </h1>
                        <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                            Gerencie integrações e preferências
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="mx-auto max-w-4xl space-y-6">
                        {/* WhatsApp Integration */}
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                                    <svg
                                        className="h-6 w-6 text-green-600"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                        Integração WhatsApp
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                        Conecte seu assistente diretamente com clientes pelo
                                        WhatsApp
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 rounded-lg border border-gray-100 bg-gray-50 p-5 dark:border-[#271e19] dark:bg-[#271e19]">
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
                                        <svg
                                            className="h-5 w-5 text-green-600"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                        NeuroFlow
                                    </h3>
                                </div>
                                <p className="mb-6 text-sm text-gray-600 dark:text-[#a8998a]">
                                    Seu assistente está pronto para atender consultas de clientes,
                                    agendar compromissos, enviar confirmações e gerenciar follow-ups
                                    diretamente pelo WhatsApp. Configure a personalidade do
                                    assistente na seção Painel Gestor.
                                </p>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-[#a8998a]">
                                            Capacidades
                                        </h4>
                                        <ul className="space-y-2">
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Agendar compromissos
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Verificar disponibilidade
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Enviar confirmações
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Gerenciar cancelamentos
                                            </li>
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-[#a8998a]">
                                            Recursos Inteligentes
                                        </h4>
                                        <ul className="space-y-2">
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Compreensão de linguagem natural
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Lembretes automáticos
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Gestão de follow-ups
                                            </li>
                                            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Check className="h-4 w-4 text-green-600" />
                                                Criação de contatos
                                            </li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <button className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-green-700">
                                        <svg
                                            className="h-4 w-4"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                                        </svg>
                                        Conectar WhatsApp
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Calendar Integrations */}
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                                    <Calendar className="h-6 w-6 text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                        Integrações de Calendário
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                        Conecte seus calendários para sincronizar eventos
                                        automaticamente
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 space-y-6">
                                {/* Google Calendar */}
                                <div className="rounded-lg border border-gray-100 bg-gray-50 p-5 dark:border-[#271e19] dark:bg-[#271e19]">
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
                                            <Calendar className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                            Google Calendar
                                        </h3>
                                    </div>
                                    <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                        Sincronize sua agenda com o Google Calendar.
                                    </p>
                                    <p className="mb-4 text-sm font-medium text-gray-700 dark:text-[#a8998a]">
                                        Para permitir que o NeuroFlow leia e gerencie seus
                                        compromissos:
                                    </p>
                                    <ol className="mb-4 ml-4 list-decimal space-y-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                        <li>Acesse seu Google Calendar</li>
                                        <li>
                                            Vá em Configurações → Configurações dos meus calendários
                                            → Compartilhar com pessoas específicas
                                        </li>
                                        <li>Adicione o email: {'{serviceAccountEmail}'}</li>
                                        <li>
                                            Selecione &quot;Fazer alterações e gerenciar
                                            compartilhamento&quot;
                                        </li>
                                        <li>Pronto! Sua agenda está conectada.</li>
                                    </ol>
                                    <button className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]">
                                        Conectar Google Calendar
                                        <ExternalLink className="h-4 w-4" />
                                    </button>
                                </div>

                                {/* iOS Calendar */}
                                <div className="rounded-lg border border-gray-100 bg-gray-50 p-5 dark:border-[#271e19] dark:bg-[#271e19]">
                                    <div className="mb-4 flex items-center gap-3">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900">
                                            <svg
                                                className="h-5 w-5 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                            iOS Calendar (Somente Leitura)
                                        </h3>
                                    </div>
                                    <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                        Para sincronizar seus eventos do Apple Calendar com o
                                        NeuroFlow:
                                    </p>
                                    <ol className="mb-4 ml-4 list-decimal space-y-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                        <li>Abra o app Calendário no seu iPhone</li>
                                        <li>Vá em Calendários → Informações</li>
                                        <li>Toque em Adicionar Calendário Assinado</li>
                                        <li>Cole seu link de feed ICS</li>
                                        <li>Pronto — seus eventos serão exibidos no NeuroFlow</li>
                                    </ol>
                                    <p className="mb-4 text-sm italic text-gray-500 dark:text-[#a8998a]">
                                        (não é possível criar ou editar eventos no iOS nesta etapa)
                                    </p>
                                    <button className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]">
                                        Ver Guia de Configuração iOS
                                        <ExternalLink className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Notification Settings */}
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                                    <Bell className="h-6 w-6 text-purple-600" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                        Configurações de Notificação
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                        Configure como você recebe lembretes e notificações
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    onClick={() => router.push('/configuracoes/notificacoes')}
                                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#372b25]"
                                >
                                    Gerenciar Notificações
                                    <ExternalLink className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
