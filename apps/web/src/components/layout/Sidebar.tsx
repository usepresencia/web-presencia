'use client';

import { useAuth } from '@/components/auth/AuthProvider';
import { useTheme } from '@/contexts/ThemeContext';
import {
    Bell,
    Briefcase,
    Calendar,
    CalendarDays,
    LayoutDashboard,
    LogOut,
    MessageSquare,
    Moon,
    Settings,
    Sparkles,
    Sun,
    Users,
} from 'lucide-react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

const menuItems = [
    {
        section: 'PRINCIPAL',
        items: [
            { icon: LayoutDashboard, label: 'Painel', href: '/dashboard' },
            { icon: MessageSquare, label: 'Chat', href: '/dashboard/chat' },
            { icon: Users, label: 'Contatos', href: '/contatos' },
            { icon: Calendar, label: 'Agenda', href: '/eventos' },
            { icon: Bell, label: 'Acompanhamento', href: '/follow-ups' },
        ],
    },
    {
        section: 'CONFIGURAÇÃO',
        items: [
            { icon: Briefcase, label: 'Serviços', href: '/servicos' },
            { icon: CalendarDays, label: 'Disponibilidade', href: '/disponibilidade' },
            { icon: Sparkles, label: 'Painel Gestor', href: '/dashboard/gerenciar-ia' },
            { icon: Settings, label: 'Configurações', href: '/configuracoes' },
        ],
    },
];

function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white dark:border-[#211d1e] dark:bg-[#18181b]">
            {/* Logo */}
            <div className="flex items-center gap-3 border-b border-gray-200 p-6 dark:border-[#211d1e]">
                <Image
                    src="/neuroflow-icon.png"
                    alt="NeuroFlow"
                    width={32}
                    height={32}
                    className="h-8 w-8"
                />
                <div>
                    <h1 className="text-lg font-bold text-[#2e241f] dark:text-white">NeuroFlow</h1>
                    <p className="text-xs text-gray-500 dark:text-[#A8998A]">Gestor Autônomo</p>
                </div>
            </div>

            {/* Menu */}
            <nav className="flex-1 overflow-y-auto p-4">
                {menuItems.map(section => (
                    <div key={section.section} className="mb-6">
                        <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-[#A8998A]">
                            {section.section}
                        </h3>
                        <div className="space-y-1">
                            {section.items.map(item => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                return (
                                    <button
                                        key={item.href}
                                        onClick={() => router.push(item.href)}
                                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-gradient-to-r from-[#fab81c] to-[#ea5643] text-white'
                                                : 'text-[#2e241f] hover:bg-gray-100 dark:text-[#A8998A] dark:hover:bg-gray-800'
                                        }`}
                                    >
                                        <Icon
                                            className={`h-5 w-5 ${isActive ? '' : 'dark:text-[#A8998A]'}`}
                                        />
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className="border-t border-gray-200 p-4 dark:border-[#211d1e]">
                <button
                    onClick={toggleTheme}
                    className={`mb-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        theme === 'dark'
                            ? 'bg-[#271e19] text-[#A8998A] hover:bg-[#2d231d] border border-[#271e19]'
                            : 'bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-200'
                    }`}
                >
                    {theme === 'dark' ? (
                        <>
                            <Moon className="h-5 w-5 dark:text-[#A8998A]" />
                            Modo Escuro
                        </>
                    ) : (
                        <>
                            <Sun className="h-5 w-5" />
                            Modo Claro
                        </>
                    )}
                </button>
                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-[#18181b]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-[#fab81c] to-[#ea5643] text-white font-semibold">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#2e241f] truncate dark:text-white">
                            {user?.name || 'User'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-[#A8998A]">Administrador</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-gray-400 hover:text-gray-600 dark:text-[#A8998A] dark:hover:text-[#A8998A]/80"
                        title="Sair"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export { Sidebar };
export default Sidebar;
