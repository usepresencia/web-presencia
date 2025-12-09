'use client';

import { Plus } from 'lucide-react';

export function DashboardHeader() {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">Painel</h1>
                <p className="text-sm text-gray-600 dark:text-[#a8998a]">Visão geral do sistema</p>
            </div>
            <button className="flex items-center gap-2 rounded-md bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-all">
                <Plus className="h-4 w-4" />
                Agendar Evento
            </button>
        </div>
    );
}
