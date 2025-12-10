'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Calendar, Clock, Edit, Eye, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TimeSlot {
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    timezone: string;
    isActive: boolean;
}

const DAYS_OF_WEEK = [
    { value: 'monday', label: 'Segunda-feira' },
    { value: 'tuesday', label: 'Terça-feira' },
    { value: 'wednesday', label: 'Quarta-feira' },
    { value: 'thursday', label: 'Quinta-feira' },
    { value: 'friday', label: 'Sexta-feira' },
    { value: 'saturday', label: 'Sábado' },
    { value: 'sunday', label: 'Domingo' },
];

const DAYS_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const TIMEZONES = [
    { value: 'America/Sao_Paulo', label: 'America/Sao_Paulo (Brasília)' },
    { value: 'America/New_York', label: 'America/New_York (EST)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST)' },
    { value: 'America/Chicago', label: 'America/Chicago (CST)' },
    { value: 'Europe/London', label: 'Europe/London (GMT)' },
    { value: 'Europe/Paris', label: 'Europe/Paris (CET)' },
    { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'Asia/Shanghai (CST)' },
    { value: 'Australia/Sydney', label: 'Australia/Sydney (AEDT)' },
    { value: 'UTC', label: 'UTC' },
];

export default function DisponibilidadePage() {
    const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
    const [formData, setFormData] = useState({
        selectedDays: [] as string[],
        startTime: '09:00',
        endTime: '17:00',
        timezone: 'America/Sao_Paulo',
    });

    useEffect(() => {
        loadTimeSlots();
    }, []);

    const loadTimeSlots = async () => {
        try {
            setLoading(true);
            // TODO: Replace with actual API call
            // const data = await availabilityApi.list();
            // Mock data for now - removido para não conflitar com os dados salvos
            setTimeSlots([]);
        } catch (error) {
            console.error('Failed to load time slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.selectedDays.length === 0) {
            alert('Selecione pelo menos um dia da semana');
            return;
        }
        try {
            if (editingSlot) {
                // TODO: Update via API
                setTimeSlots(prev =>
                    prev.map(slot =>
                        slot.id === editingSlot.id
                            ? {
                                  ...slot,
                                  startTime: formData.startTime,
                                  endTime: formData.endTime,
                                  timezone: formData.timezone,
                              }
                            : slot,
                    ),
                );
            } else {
                // TODO: Create via API - criar um slot para cada dia selecionado
                // Remove slots existentes para os dias selecionados antes de adicionar novos
                const updatedSlots = timeSlots.filter(
                    slot => !formData.selectedDays.includes(slot.dayOfWeek),
                );
                const newSlots: TimeSlot[] = formData.selectedDays.map((day, index) => ({
                    id: `${Date.now()}-${day}-${index}`,
                    dayOfWeek: day,
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                    timezone: formData.timezone,
                    isActive: true,
                }));
                setTimeSlots([...updatedSlots, ...newSlots]);
            }
            handleCancel();
        } catch (error) {
            console.error('Failed to save time slot:', error);
            alert('Erro ao salvar horário');
        }
    };

    const handleEdit = (slot: TimeSlot) => {
        setEditingSlot(slot);
        setFormData({
            selectedDays: [slot.dayOfWeek],
            startTime: slot.startTime,
            endTime: slot.endTime,
            timezone: slot.timezone,
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este horário?')) {
            return;
        }
        try {
            // TODO: Delete via API
            setTimeSlots(prev => prev.filter(slot => slot.id !== id));
        } catch (error) {
            console.error('Failed to delete time slot:', error);
            alert('Erro ao excluir horário');
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            // TODO: Update via API
            setTimeSlots(prev =>
                prev.map(slot => (slot.id === id ? { ...slot, isActive: !slot.isActive } : slot)),
            );
        } catch (error) {
            console.error('Failed to toggle time slot:', error);
            alert('Erro ao alterar status do horário');
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingSlot(null);
        setFormData({
            selectedDays: [],
            startTime: '09:00',
            endTime: '17:00',
            timezone: 'America/Sao_Paulo',
        });
    };

    const toggleDay = (day: string) => {
        setFormData(prev => ({
            ...prev,
            selectedDays: prev.selectedDays.includes(day)
                ? prev.selectedDays.filter(d => d !== day)
                : [...prev.selectedDays, day],
        }));
    };

    const getTimeSlotForDay = (day: string) => {
        return timeSlots.find(slot => slot.dayOfWeek === day);
    };

    const getDayLabel = (day: string) => {
        return DAYS_OF_WEEK.find(d => d.value === day)?.label || day;
    };

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Agendas Disponíveis
                            </h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                                Configure sua disponibilidade para agendamentos
                            </p>
                        </div>
                        {!showForm && (
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
                            >
                                <Plus className="h-4 w-4" />
                                Adicionar Horário
                            </button>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="mx-auto max-w-4xl">
                        {/* Form */}
                        {showForm && (
                            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                        {editingSlot ? 'Editar Horário' : 'Novo Horário'}
                                    </h2>
                                    <button
                                        onClick={handleCancel}
                                        className="rounded-lg p-1 text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                            Dias da Semana *
                                        </label>
                                        <div className="grid grid-cols-2 gap-2 rounded-lg border border-gray-300 bg-white p-3 dark:border-[#271e19] dark:bg-[#201713]">
                                            {DAYS_OF_WEEK.map(day => (
                                                <label
                                                    key={day.value}
                                                    className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-gray-50 dark:hover:bg-[#271e19]"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.selectedDays.includes(
                                                            day.value,
                                                        )}
                                                        onChange={() => toggleDay(day.value)}
                                                        className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500 dark:border-[#271e19] dark:checked:bg-orange-600 dark:checked:border-orange-600"
                                                    />
                                                    <span className="text-sm text-gray-700 dark:text-[#a8998a]">
                                                        {day.label}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                                Horário de Início *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    value={formData.startTime}
                                                    onChange={e =>
                                                        setFormData({
                                                            ...formData,
                                                            startTime: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                                Horário de Término *
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    value={formData.endTime}
                                                    onChange={e =>
                                                        setFormData({
                                                            ...formData,
                                                            endTime: e.target.value,
                                                        })
                                                    }
                                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                            Fuso Horário
                                        </label>
                                        <select
                                            value={formData.timezone}
                                            onChange={e =>
                                                setFormData({
                                                    ...formData,
                                                    timezone: e.target.value,
                                                })
                                            }
                                            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                        >
                                            {TIMEZONES.map(tz => (
                                                <option key={tz.value} value={tz.value}>
                                                    {tz.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={handleCancel}
                                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:hover:bg-[#2d231d]"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
                                        >
                                            <Calendar className="h-4 w-4" />
                                            Salvar Horário
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Daily Schedule Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <p className="text-gray-500">Carregando horários...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
                                {DAYS_ORDER.map(day => {
                                    const slot = getTimeSlotForDay(day);
                                    return (
                                        <div
                                            key={day}
                                            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-[#271e19] dark:bg-[#201713]"
                                        >
                                            <h3 className="mb-4 text-base font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                {getDayLabel(day)}
                                            </h3>
                                            {slot ? (
                                                <div>
                                                    <div className="mb-3 flex items-center gap-2">
                                                        <Clock className="h-4 w-4 text-gray-400 dark:text-[#a8998a]" />
                                                        <span
                                                            className={`text-sm font-medium ${
                                                                slot.isActive
                                                                    ? 'text-gray-700'
                                                                    : 'text-gray-400 line-through'
                                                            }`}
                                                        >
                                                            {slot.startTime} - {slot.endTime}
                                                        </span>
                                                    </div>
                                                    <div className="mb-4">
                                                        <span
                                                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                                                                slot.isActive
                                                                    ? 'bg-orange-100 text-orange-700'
                                                                    : 'bg-gray-100 text-gray-500'
                                                            }`}
                                                        >
                                                            {slot.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() =>
                                                                handleToggleActive(slot.id)
                                                            }
                                                            className={`rounded-lg p-1.5 transition-colors ${
                                                                slot.isActive
                                                                    ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                                                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                                            }`}
                                                            title={
                                                                slot.isActive
                                                                    ? 'Desativar temporariamente'
                                                                    : 'Ativar'
                                                            }
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleEdit(slot)}
                                                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                                                            title="Editar"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(slot.id)}
                                                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                                                            title="Excluir"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-400">
                                                    Sem horários
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
