'use client';

import { useAuth } from '@/components/auth/AuthProvider';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function Home() {
    const { user, logout } = useAuth();

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="mx-auto max-w-4xl rounded-lg bg-white p-8 shadow-lg">
                    <div className="mb-8 flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                        <button
                            onClick={logout}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        >
                            Sair
                        </button>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-md bg-blue-50 p-4">
                            <h2 className="text-lg font-medium text-blue-900">
                                Bem-vindo, {user?.name}!
                            </h2>
                            <p className="mt-1 text-blue-700">
                                Você está logado como <strong>{user?.role}</strong>.
                            </p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="rounded-lg border border-gray-200 p-6">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Status do Sistema
                                </h3>
                                <p className="mt-2 text-gray-500">
                                    Todos os serviços operando normalmente.
                                </p>
                            </div>
                            <div className="rounded-lg border border-gray-200 p-6">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Atividades Recentes
                                </h3>
                                <p className="mt-2 text-gray-500">
                                    Nenhuma atividade recente registrada.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
}
