'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { followUpsApi } from '@eiaction/api-client';
import type { FollowUpDTO } from '@eiaction/types';
import { Bell, Check, Edit, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type FilterStatus = 'pending' | 'completed' | 'cancelled' | 'all';

export default function FollowUpsPage() {
    const [followUps, setFollowUps] = useState<FollowUpDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>('pending');
    const [showModal, setShowModal] = useState(false);
    const [editingFollowUp, setEditingFollowUp] = useState<FollowUpDTO | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        contactName: '',
        date: '',
        time: '',
        priority: 'medium' as 'low' | 'medium' | 'high',
        description: '',
    });

    useEffect(() => {
        loadFollowUps();
    }, []);

    const loadFollowUps = async () => {
        try {
            setLoading(true);
            const data = await followUpsApi.list();
            setFollowUps(data);
        } catch (error) {
            console.error('Failed to load follow-ups:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (id: string) => {
        try {
            await followUpsApi.update(id, { status: 'completed' });
            await loadFollowUps();
        } catch (error) {
            console.error('Failed to complete follow-up:', error);
            alert('Erro ao completar acompanhamento');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este acompanhamento?')) {
            return;
        }
        try {
            await followUpsApi.delete(id);
            await loadFollowUps();
        } catch (error) {
            console.error('Failed to delete follow-up:', error);
            alert('Erro ao excluir acompanhamento');
        }
    };

    const handleOpenModal = (followUp?: FollowUpDTO) => {
        if (followUp) {
            setEditingFollowUp(followUp);
            const date = new Date(followUp.date);
            setFormData({
                title: followUp.title,
                contactName: followUp.contactName,
                date: date.toISOString().split('T')[0],
                time: date.toTimeString().slice(0, 5),
                priority: followUp.priority,
                description: followUp.description || '',
            });
        } else {
            setEditingFollowUp(null);
            setFormData({
                title: '',
                contactName: '',
                date: '',
                time: '',
                priority: 'medium',
                description: '',
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingFollowUp(null);
        setFormData({
            title: '',
            contactName: '',
            date: '',
            time: '',
            priority: 'medium',
            description: '',
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.contactName || !formData.date || !formData.time) {
            alert('Preencha todos os campos obrigatórios');
            return;
        }

        try {
            const dateTime = new Date(`${formData.date}T${formData.time}`);
            const followUpData = {
                title: formData.title,
                contactName: formData.contactName,
                date: dateTime.toISOString(),
                priority: formData.priority,
                description: formData.description || undefined,
                status: 'pending' as const,
            };

            if (editingFollowUp) {
                await followUpsApi.update(editingFollowUp.id, followUpData);
            } else {
                await followUpsApi.create(followUpData);
            }

            await loadFollowUps();
            handleCloseModal();
        } catch (error) {
            console.error('Failed to save follow-up:', error);
            alert('Erro ao salvar acompanhamento');
        }
    };

    const filteredFollowUps = followUps.filter(followUp => {
        if (activeFilter === 'all') return true;
        const status = followUp.status || 'pending';
        return status === activeFilter;
    });

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'bg-red-100 text-red-700';
            case 'medium':
                return 'bg-blue-100 text-blue-700';
            case 'low':
                return 'bg-gray-100 text-gray-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            case 'pending':
                return 'bg-orange-100 text-orange-700';
            default:
                return 'bg-orange-100 text-orange-700';
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Acompanhamento
                            </h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                                Acompanhe ligações de retenção e follow-ups de clientes
                            </p>
                        </div>
                        <button
                            onClick={() => handleOpenModal()}
                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
                        >
                            <Plus className="h-4 w-4" />
                            Agendar Follow-Up
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {/* Filter Tabs */}
                    <div className="mb-6 flex gap-2">
                        {[
                            { id: 'pending', label: 'Pendentes' },
                            { id: 'completed', label: 'Concluídos' },
                            { id: 'cancelled', label: 'Cancelados' },
                            { id: 'all', label: 'Todos' },
                        ].map(filter => (
                            <button
                                key={filter.id}
                                onClick={() => setActiveFilter(filter.id as FilterStatus)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                    activeFilter === filter.id
                                        ? 'bg-[#271e19] text-[#F6F2EE] dark:bg-[#271e19] dark:text-[#F6F2EE]'
                                        : 'text-gray-600 hover:bg-[#271e19] hover:text-[#F6F2EE] dark:text-[#a8998a] dark:hover:bg-[#271e19] dark:hover:text-[#F6F2EE]'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>

                    {/* Follow-Ups List */}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-gray-500">Carregando acompanhamentos...</p>
                        </div>
                    ) : filteredFollowUps.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Bell className="mb-4 h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">
                                {activeFilter === 'all'
                                    ? 'Nenhum acompanhamento cadastrado'
                                    : 'Nenhum acompanhamento encontrado para este filtro'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredFollowUps.map(followUp => {
                                const status = followUp.status || 'pending';
                                const description = followUp.description || '';

                                return (
                                    <div
                                        key={followUp.id}
                                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-[#271e19] dark:bg-[#201713]"
                                    >
                                        <div className="flex items-start gap-4">
                                            {/* Icon */}
                                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                                                <Bell className="h-6 w-6 text-orange-600" />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1">
                                                <h3 className="mb-1 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                    {followUp.title}
                                                </h3>
                                                <p className="mb-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                    {followUp.contactName}
                                                </p>
                                                {description && (
                                                    <p className="mb-3 text-sm text-gray-500 dark:text-[#a8998a]">
                                                        {description}
                                                    </p>
                                                )}
                                                <p className="mb-3 text-sm text-gray-500">
                                                    {formatDate(followUp.date)} •{' '}
                                                    {formatTime(followUp.date)}
                                                </p>

                                                {/* Tags */}
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-medium ${getPriorityColor(
                                                            followUp.priority,
                                                        )}`}
                                                    >
                                                        {followUp.priority}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                                                            status,
                                                        )}`}
                                                    >
                                                        {status === 'pending'
                                                            ? 'pending'
                                                            : status === 'completed'
                                                              ? 'completed'
                                                              : 'cancelled'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2">
                                                {status === 'pending' && (
                                                    <button
                                                        onClick={() => handleComplete(followUp.id)}
                                                        className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-green-700"
                                                    >
                                                        <Check className="h-4 w-4" />
                                                        Complete
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleOpenModal(followUp)}
                                                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-[#271e19] dark:text-[#a8998a]"
                                                    title="Editar"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(followUp.id)}
                                                    className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Cadastrar/Editar Follow-Up */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
                    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl dark:bg-[#201713] dark:border dark:border-[#271e19]">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                {editingFollowUp ? 'Editar Acompanhamento' : 'Novo Acompanhamento'}
                            </h2>
                            <button
                                onClick={handleCloseModal}
                                className="rounded-lg p-1 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-[#a8998a]"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                    Título *
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={e =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    placeholder="Ex: Retorno de ligação"
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                    Nome do Contato *
                                </label>
                                <input
                                    type="text"
                                    value={formData.contactName}
                                    onChange={e =>
                                        setFormData({ ...formData, contactName: e.target.value })
                                    }
                                    placeholder="Ex: João Silva"
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                        Data *
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={e =>
                                            setFormData({ ...formData, date: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                        Horário *
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.time}
                                        onChange={e =>
                                            setFormData({ ...formData, time: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                    Prioridade *
                                </label>
                                <select
                                    value={formData.priority}
                                    onChange={e =>
                                        setFormData({
                                            ...formData,
                                            priority: e.target.value as 'low' | 'medium' | 'high',
                                        })
                                    }
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                    required
                                >
                                    <option value="low">Baixa</option>
                                    <option value="medium">Média</option>
                                    <option value="high">Alta</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                    Descrição
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={e =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    placeholder="Adicione uma descrição opcional..."
                                    rows={4}
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#2d231d]"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
                                >
                                    {editingFollowUp ? 'Salvar Alterações' : 'Criar Acompanhamento'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
