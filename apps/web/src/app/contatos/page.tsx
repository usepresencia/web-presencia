'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { contactsApi } from '@eiaction/api-client';
import type { ContactDTO } from '@eiaction/types';
import { Building2, Edit, Mail, Phone, Plus, Search, Trash2, User } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ContatosPage() {
    const [contacts, setContacts] = useState<ContactDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = async () => {
        try {
            setLoading(true);
            const data = await contactsApi.list();
            setContacts(data);
        } catch (error) {
            console.error('Failed to load contacts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este contato?')) {
            return;
        }
        try {
            await contactsApi.delete(id);
            await loadContacts();
        } catch (error) {
            console.error('Failed to delete contact:', error);
            alert('Erro ao excluir contato');
        }
    };

    const filteredContacts = contacts.filter(
        contact =>
            contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            contact.email.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const getAvatarColor = (name: string) => {
        const colors = [
            'bg-purple-500',
            'bg-blue-500',
            'bg-green-500',
            'bg-orange-500',
            'bg-pink-500',
            'bg-indigo-500',
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Contatos
                            </h1>
                            <p className="mt-1 text-sm text-gray-500 dark:text-[#a8998a]">
                                Gerencie seus relacionamentos com clientes
                            </p>
                        </div>
                        <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90">
                            <Plus className="h-4 w-4" />
                            Adicionar Contato
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    {/* Search Bar */}
                    <div className="mb-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar contatos..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white px-10 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:bg-[#201713] dark:border-[#271e19] dark:text-[#a8998a] dark:placeholder-gray-500"
                            />
                        </div>
                    </div>

                    {/* Contacts Grid */}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-gray-500 dark:text-[#a8998a]">
                                Carregando contatos...
                            </p>
                        </div>
                    ) : filteredContacts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <User className="mb-4 h-12 w-12 text-gray-400" />
                            <p className="text-gray-500 dark:text-[#a8998a]">
                                {searchQuery
                                    ? 'Nenhum contato encontrado'
                                    : 'Nenhum contato cadastrado'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredContacts.map(contact => (
                                <div
                                    key={contact.id}
                                    className="relative rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-[#271e19] dark:bg-[#201713]"
                                >
                                    {/* Actions */}
                                    <div className="absolute right-4 top-4 flex gap-2">
                                        <button
                                            onClick={() => {
                                                // TODO: Implementar edição
                                                alert('Editar contato');
                                            }}
                                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                                            title="Editar"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(contact.id)}
                                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-100 hover:text-red-600"
                                            title="Excluir"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                    {/* Avatar */}
                                    <div className="mb-4 flex items-center gap-4">
                                        <div
                                            className={`flex h-16 w-16 items-center justify-center rounded-full ${getAvatarColor(
                                                contact.name,
                                            )} text-lg font-semibold text-white`}
                                        >
                                            {getInitials(contact.name)}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                {contact.name}
                                            </h3>
                                            <span
                                                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    contact.status === 'active'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                }`}
                                            >
                                                {contact.status === 'active'
                                                    ? 'active'
                                                    : 'inactive'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Contact Info */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                            <Mail className="h-4 w-4 text-gray-400" />
                                            <span className="truncate">{contact.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                            <Phone className="h-4 w-4 text-gray-400" />
                                            <span className="text-gray-400">Não informado</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-[#a8998a]">
                                            <Building2 className="h-4 w-4 text-gray-400" />
                                            <span className="text-gray-400">Não informado</span>
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-[#a8998a]">
                                            cliente
                                        </span>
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
