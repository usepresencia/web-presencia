'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Briefcase, Clock, Edit, Eye, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface Service {
    id: string;
    name: string;
    description: string;
    duration: number; // em minutos
    price: number;
    category: string;
    isActive: boolean;
    color: string; // cor do ponto indicador
    image?: string; // URL da imagem do serviço
}

const COLOR_OPTIONS = [
    { value: 'orange', class: 'bg-orange-500' },
    { value: 'red', class: 'bg-red-500' },
    { value: 'yellow', class: 'bg-yellow-500' },
    { value: 'green', class: 'bg-green-500' },
    { value: 'blue', class: 'bg-blue-500' },
    { value: 'purple', class: 'bg-purple-500' },
    { value: 'pink', class: 'bg-pink-500' },
    { value: 'indigo', class: 'bg-indigo-500' },
];

export default function ServicosPage() {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        try {
            setLoading(true);
            // TODO: Replace with actual API call
            // Mock data
            const mockData: Service[] = [
                {
                    id: '1',
                    name: 'Sessão de Coaching',
                    description: 'Sessão individual de coaching executivo',
                    duration: 60,
                    price: 250.0,
                    category: 'Coaching',
                    isActive: true,
                    color: 'orange',
                    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=300&fit=crop',
                },
                {
                    id: '2',
                    name: 'Mentoria Empresarial',
                    description: 'Mentoria para empreendedores',
                    duration: 90,
                    price: 350.0,
                    category: 'Mentoria',
                    isActive: true,
                    color: 'red',
                    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop',
                },
                {
                    id: '3',
                    name: 'Avaliação Inicial',
                    description: 'Primeira consulta de avaliação',
                    duration: 45,
                    price: 0,
                    category: 'Avaliação',
                    isActive: true,
                    color: 'yellow',
                    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=300&fit=crop',
                },
                {
                    id: '4',
                    name: 'Workshop em Grupo',
                    description: 'Workshop para equipes até 10 pessoas',
                    duration: 180,
                    price: 1500.0,
                    category: 'Workshop',
                    isActive: true,
                    color: 'green',
                    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=400&h=300&fit=crop',
                },
                {
                    id: '5',
                    name: 'Consultoria',
                    description: 'Consultoria',
                    duration: 60,
                    price: 149.0,
                    category: 'Consultoria',
                    isActive: true,
                    color: 'purple',
                    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&h=300&fit=crop',
                },
            ];
            setServices(mockData);
        } catch (error) {
            console.error('Failed to load services:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleActive = async (id: string) => {
        try {
            // TODO: Update via API
            setServices(prev =>
                prev.map(service =>
                    service.id === id ? { ...service, isActive: !service.isActive } : service,
                ),
            );
        } catch (error) {
            console.error('Failed to toggle service:', error);
            alert('Erro ao alterar status do serviço');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este serviço?')) {
            return;
        }
        try {
            // TODO: Delete via API
            setServices(prev => prev.filter(service => service.id !== id));
        } catch (error) {
            console.error('Failed to delete service:', error);
            alert('Erro ao excluir serviço');
        }
    };

    const getColorClass = (color: string) => {
        return COLOR_OPTIONS.find(c => c.value === color)?.class || 'bg-gray-500';
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(price);
    };

    const formatDuration = (minutes: number) => {
        if (minutes < 60) {
            return `${minutes} min`;
        }
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    };

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Serviços
                            </h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                                Gerencie serviços e ofertas disponíveis
                            </p>
                        </div>
                        <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90">
                            <Plus className="h-4 w-4" />
                            Adicionar Serviço
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-gray-500">Carregando serviços...</p>
                        </div>
                    ) : services.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Briefcase className="mb-4 h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">Nenhum serviço cadastrado</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {services.map(service => (
                                <div
                                    key={service.id}
                                    className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-lg dark:border-[#271e19] dark:bg-[#201713]"
                                >
                                    {/* Image */}
                                    {service.image && (
                                        <div className="relative h-48 w-full overflow-hidden">
                                            <Image
                                                src={service.image}
                                                alt={service.name}
                                                fill
                                                className="object-cover transition-transform group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                                        </div>
                                    )}

                                    <div className="p-6">
                                        {/* Header with dot and title */}
                                        <div className="mb-4 flex items-start gap-3">
                                            <div
                                                className={`mt-1 h-3 w-3 rounded-full ${getColorClass(
                                                    service.color,
                                                )}`}
                                            />
                                            <div className="flex-1">
                                                <h3 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                    {service.name}
                                                </h3>
                                            </div>
                                        </div>

                                        {/* Tags */}
                                        <div className="mb-3 flex flex-wrap gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    service.isActive
                                                        ? 'bg-orange-100 text-orange-700'
                                                        : 'bg-gray-100 text-gray-500'
                                                }`}
                                            >
                                                {service.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                                {service.category}
                                            </span>
                                        </div>

                                        {/* Description */}
                                        <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                            {service.description}
                                        </p>

                                        {/* Duration and Price */}
                                        <div className="mb-4 flex items-center justify-between border-t border-gray-100 pt-4">
                                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                                <Clock className="h-4 w-4 text-gray-400" />
                                                <span>{formatDuration(service.duration)}</span>
                                            </div>
                                            <div className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                {formatPrice(service.price)}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                                            <button
                                                onClick={() => handleToggleActive(service.id)}
                                                className={`rounded-lg p-2 transition-colors ${
                                                    service.isActive
                                                        ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                                                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                                }`}
                                                title={
                                                    service.isActive
                                                        ? 'Desativar serviço'
                                                        : 'Ativar serviço'
                                                }
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    // TODO: Implementar edição
                                                    alert('Editar serviço');
                                                }}
                                                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                                                title="Editar"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(service.id)}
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
        </DashboardLayout>
    );
}
