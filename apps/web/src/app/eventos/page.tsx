'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { eventsApi } from '@eiaction/api-client';
import type { EventDTO } from '@eiaction/types';
import { Calendar as CalendarIcon, Clock, Edit, MapPin, Plus, Trash2, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type FilterStatus = 'all' | 'scheduled' | 'confirmed' | 'cancelled' | 'completed';

export default function EventosPage() {
    const [events, setEvents] = useState<EventDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
    const [showModal, setShowModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventDTO | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        attendee: '',
        date: '',
        time: '',
        status: 'scheduled' as 'confirmed' | 'scheduled' | 'cancelled',
    });

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            setLoading(true);
            const data = await eventsApi.list();
            setEvents(data);
        } catch (error) {
            console.error('Failed to load events:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este evento?')) {
            return;
        }
        try {
            await eventsApi.delete(id);
            await loadEvents();
        } catch (error) {
            console.error('Failed to delete event:', error);
            alert('Erro ao excluir evento');
        }
    };

    const handleOpenModal = (event?: EventDTO) => {
        if (event) {
            setEditingEvent(event);
            const date = new Date(event.date);
            setFormData({
                title: event.title,
                attendee: event.attendee,
                date: date.toISOString().split('T')[0],
                time: date.toTimeString().slice(0, 5),
                status: event.status,
            });
        } else {
            setEditingEvent(null);
            setFormData({
                title: '',
                attendee: '',
                date: '',
                time: '',
                status: 'scheduled',
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingEvent(null);
        setFormData({
            title: '',
            attendee: '',
            date: '',
            time: '',
            status: 'scheduled',
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.attendee || !formData.date || !formData.time) {
            alert('Preencha todos os campos obrigatórios');
            return;
        }

        try {
            const dateTime = new Date(`${formData.date}T${formData.time}`);
            const eventData = {
                title: formData.title,
                attendee: formData.attendee,
                date: dateTime.toISOString(),
                status: formData.status,
            };

            if (editingEvent) {
                await eventsApi.update(editingEvent.id, eventData);
            } else {
                await eventsApi.create(eventData);
            }

            await loadEvents();
            handleCloseModal();
        } catch (error) {
            console.error('Failed to save event:', error);
            alert('Erro ao salvar evento');
        }
    };

    const filteredEvents = events.filter(event => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'completed') {
            // Se não houver status 'completed', podemos usar uma lógica diferente
            return false;
        }
        return event.status === activeFilter;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-700';
            case 'scheduled':
                return 'bg-blue-100 text-blue-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            case 'completed':
                return 'bg-gray-100 text-gray-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'confirmado';
            case 'scheduled':
                return 'agendado';
            case 'cancelled':
                return 'cancelado';
            case 'completed':
                return 'concluído';
            default:
                return status;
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

    const getEndTime = (dateString: string, durationMinutes: number = 60) => {
        const date = new Date(dateString);
        date.setMinutes(date.getMinutes() + durationMinutes);
        return formatTime(date.toISOString());
    };

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Agenda
                            </h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                                Agende e gerencie compromissos
                            </p>
                        </div>
                        <button
                            onClick={() => handleOpenModal()}
                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
                        >
                            <Plus className="h-4 w-4" />
                            Agendar Evento
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {/* Filter Tabs */}
                    <div className="mb-6 flex gap-2">
                        {[
                            { id: 'all', label: 'Todos' },
                            { id: 'scheduled', label: 'Agendados' },
                            { id: 'confirmed', label: 'Confirmados' },
                            { id: 'cancelled', label: 'Cancelados' },
                            { id: 'completed', label: 'Concluídos' },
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

                    {/* Events List */}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-gray-500">Carregando eventos...</p>
                        </div>
                    ) : filteredEvents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <CalendarIcon className="mb-4 h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">
                                {activeFilter === 'all'
                                    ? 'Nenhum evento cadastrado'
                                    : 'Nenhum evento encontrado para este filtro'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredEvents.map(event => (
                                <div
                                    key={event.id}
                                    className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-[#271e19] dark:bg-[#201713]"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h3 className="mb-4 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                {event.title}
                                            </h3>

                                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    <span>{event.attendee}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                    <Clock className="h-4 w-4 text-gray-400" />
                                                    <span>
                                                        {formatTime(event.date)} -{' '}
                                                        {getEndTime(event.date)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                    <CalendarIcon className="h-4 w-4 text-gray-400" />
                                                    <span>{formatDate(event.date)}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                    <MapPin className="h-4 w-4 text-gray-400" />
                                                    <span className="text-gray-400">
                                                        Local não informado
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center gap-2">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                                                        event.status,
                                                    )}`}
                                                >
                                                    {getStatusLabel(event.status)}
                                                </span>
                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                                    Status
                                                </span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="ml-4 flex gap-2">
                                            <button
                                                onClick={() => handleOpenModal(event)}
                                                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-[#271e19] dark:text-[#a8998a]"
                                                title="Editar"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(event.id)}
                                                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                                                title="Excluir"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Agendar/Editar Evento */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
                    <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl dark:bg-[#201713] dark:border dark:border-[#271e19]">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                {editingEvent ? 'Editar Evento' : 'Agendar Evento'}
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
                                    Título do Evento *
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={e =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    placeholder="Ex: Consulta, Reunião, etc."
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-[#F6F2EE]">
                                    Participante *
                                </label>
                                <input
                                    type="text"
                                    value={formData.attendee}
                                    onChange={e =>
                                        setFormData({ ...formData, attendee: e.target.value })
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
                                    Status *
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={e =>
                                        setFormData({
                                            ...formData,
                                            status: e.target.value as
                                                | 'confirmed'
                                                | 'scheduled'
                                                | 'cancelled',
                                        })
                                    }
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a]"
                                    required
                                >
                                    <option value="scheduled">Agendado</option>
                                    <option value="confirmed">Confirmado</option>
                                    <option value="cancelled">Cancelado</option>
                                </select>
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
                                    {editingEvent ? 'Salvar Alterações' : 'Agendar Evento'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
