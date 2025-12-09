'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { assistantApi, type AssistantProfileDTO } from '@eiaction/api-client';
import { useEffect, useState } from 'react';

const toneOptions = [
    { value: 'Elegant_Warmth', label: 'Elegância Calorosa' },
    { value: 'Charismatic', label: 'Carismático' },
    { value: 'friendly', label: 'Amigável' },
    { value: 'warm', label: 'Caloroso' },
    { value: 'professional', label: 'Profissional e Acolhedor' },
    { value: 'direct', label: 'Direto' },
];

export default function GerenciarIAPage() {
    const [profile, setProfile] = useState<AssistantProfileDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showNewProfileModal, setShowNewProfileModal] = useState(false);
    const [newProfile, setNewProfile] = useState<AssistantProfileDTO>({
        name: '',
        isActive: true,
        tone: 'friendly',
        speakingStyle: '',
        toneAdjustmentsByIntent: {},
        intentModes: {},
        salesStrategy: '',
        linguisticTraits: {
            openings: [],
            fillers: [],
            empathyMarkers: [],
            clarificationTactics: [],
        },
        avoid: [],
        principles: [],
        personaBackground: '',
    });
    const [activeTab, setActiveTab] = useState<
        'basic' | 'linguistic' | 'intentions' | 'principles'
    >('basic');

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const data = await assistantApi.getDefaultProfile();
            setProfile(data);
        } catch (error) {
            console.error('Failed to load profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!profile) return;

        try {
            setSaving(true);
            await assistantApi.updateDefaultProfile(profile);
            alert('Perfil salvo com sucesso!');
        } catch (error) {
            console.error('Failed to save profile:', error);
            alert('Erro ao salvar perfil');
        } finally {
            setSaving(false);
        }
    };

    const updateField = <K extends keyof AssistantProfileDTO>(
        field: K,
        value: AssistantProfileDTO[K],
    ) => {
        if (!profile) return;
        setProfile({ ...profile, [field]: value });
    };

    const updateLinguisticTrait = (
        trait: keyof AssistantProfileDTO['linguisticTraits'],
        value: string[],
    ) => {
        if (!profile) return;
        setProfile({
            ...profile,
            linguisticTraits: {
                ...profile.linguisticTraits,
                [trait]: value,
            },
        });
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500">Carregando perfil...</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!profile) {
        return (
            <DashboardLayout>
                <div className="flex h-full items-center justify-center">
                    <p className="text-gray-500">Erro ao carregar perfil</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col bg-gray-50 dark:bg-[#19130f]">
                {/* Header */}
                <div className="border-b border-gray-200 bg-white px-8 py-6 dark:border-[#271e19] dark:bg-[#201713]">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Painel do Gestor
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-[#a8998a]">
                                Configure a personalidade do seu assistente IA
                            </p>
                        </div>
                        <button
                            onClick={() => setShowNewProfileModal(true)}
                            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                        >
                            <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            Criar Perfil
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar - Perfis de Assistente */}
                    <div className="w-80 flex-shrink-0 border-r border-gray-200 bg-white dark:border-[#261e19] dark:bg-[#201713]">
                        <div className="p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <svg
                                    className="h-5 w-5 text-gray-600 dark:text-[#a8998a]"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                    />
                                </svg>
                                <h2 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                    Perfis de Assistente
                                </h2>
                            </div>
                            <button
                                onClick={() => setShowNewProfileModal(true)}
                                className="mb-6 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-[#261e19] dark:text-[#a8998a] dark:hover:bg-[#271e19]"
                            >
                                + Novo Perfil
                            </button>

                            {/* Lista de Perfis */}
                            <div className="space-y-4">
                                {/* Perfil Default */}
                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-[#261e19] dark:bg-[#271e19]">
                                    <div className="mb-2 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                {profile.name}
                                            </span>
                                            <svg
                                                className="h-4 w-4 text-gray-400 dark:text-[#a8998a]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                                />
                                            </svg>
                                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-[#a8998a]">
                                                Default
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    profile.isActive !== false
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                        : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-[#a8998a]'
                                                }`}
                                            >
                                                {profile.isActive !== false ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() =>
                                                    updateField('isActive', !profile.isActive)
                                                }
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                    profile.isActive !== false
                                                        ? 'bg-orange-500'
                                                        : 'bg-gray-300'
                                                }`}
                                            >
                                                <span
                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                        profile.isActive !== false
                                                            ? 'translate-x-6'
                                                            : 'translate-x-1'
                                                    }`}
                                                />
                                            </button>
                                            <button
                                                className="p-1 text-gray-400 hover:text-red-600 dark:text-[#a8998a] dark:hover:text-red-400"
                                                title="Excluir"
                                            >
                                                <svg
                                                    className="h-4 w-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-[#a8998a]">
                                        {toneOptions.find(t => t.value === profile.tone)?.label ||
                                            profile.tone}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Área Principal - Configuração do Perfil */}
                    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-[#271e19] dark:bg-[#201713]">
                        {/* Tabs */}
                        <div className="px-6 py-4">
                            <div className="flex gap-2">
                                {[
                                    { id: 'basic', label: 'Básico' },
                                    { id: 'linguistic', label: 'Linguística' },
                                    { id: 'intentions', label: 'Intenções' },
                                    { id: 'principles', label: 'Princípios' },
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() =>
                                            setActiveTab(
                                                tab.id as
                                                    | 'basic'
                                                    | 'linguistic'
                                                    | 'intentions'
                                                    | 'principles',
                                            )
                                        }
                                        className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                            activeTab === tab.id
                                                ? 'bg-[#271e19] text-[#F6F2EE] dark:bg-[#271e19] dark:text-[#F6F2EE]'
                                                : 'text-gray-600 hover:bg-[#271e19] hover:text-[#F6F2EE] dark:text-[#a8998a] dark:hover:bg-[#271e19] dark:hover:text-[#F6F2EE]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="flex-1 overflow-y-auto p-8">
                            {activeTab === 'basic' && (
                                <div className="space-y-6">
                                    <div>
                                        <div className="mb-3 flex items-center gap-2">
                                            <svg
                                                className="h-5 w-5 text-gray-600 dark:text-[#a8998a]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                />
                                            </svg>
                                            <h3 className="text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                                Perfil do Assistente
                                            </h3>
                                        </div>
                                        <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                            Informações básicas de identidade e tom de comunicação
                                        </p>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Nome do Assistente *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profile.name}
                                                    onChange={e =>
                                                        updateField('name', e.target.value)
                                                    }
                                                    placeholder="Ex: Sofia, Carlos, Assistente Virtual"
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 cursor-not-allowed dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Tom de Comunicação *
                                                </label>
                                                <select
                                                    value={profile.tone}
                                                    onChange={e =>
                                                        updateField(
                                                            'tone',
                                                            e.target
                                                                .value as AssistantProfileDTO['tone'],
                                                        )
                                                    }
                                                    disabled
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm text-gray-700 cursor-not-allowed dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                >
                                                    {toneOptions.map(option => (
                                                        <option
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Estilo de Fala
                                                </label>
                                                <textarea
                                                    value={profile.speakingStyle}
                                                    onChange={e =>
                                                        updateField('speakingStyle', e.target.value)
                                                    }
                                                    placeholder="Descreva como o assistente deve se comunicar. Ex: Usa linguagem clara e objetiva, com toques de empatia..."
                                                    rows={6}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Background da Persona
                                                </label>
                                                <textarea
                                                    value={profile.personaBackground}
                                                    onChange={e =>
                                                        updateField(
                                                            'personaBackground',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Descreva a história e contexto do assistente. Isso ajuda a criar respostas mais consistentes..."
                                                    rows={6}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Estratégia de Vendas
                                                </label>
                                                <textarea
                                                    value={profile.salesStrategy}
                                                    onChange={e =>
                                                        updateField('salesStrategy', e.target.value)
                                                    }
                                                    placeholder="Descreva a abordagem de vendas. Ex: Foco em benefícios, perguntas abertas, identificação de necessidades..."
                                                    rows={6}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'linguistic' && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="mb-3 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                            Traços Linguísticos
                                        </h3>
                                        <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                            Configure padrões de linguagem e comunicação
                                        </p>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Aberturas
                                                </label>
                                                <textarea
                                                    value={profile.linguisticTraits.openings.join(
                                                        '\n',
                                                    )}
                                                    onChange={e =>
                                                        updateLinguisticTrait(
                                                            'openings',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Uma por linha"
                                                    rows={4}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Preenchimentos
                                                </label>
                                                <textarea
                                                    value={profile.linguisticTraits.fillers.join(
                                                        '\n',
                                                    )}
                                                    onChange={e =>
                                                        updateLinguisticTrait(
                                                            'fillers',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Uma por linha"
                                                    rows={4}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Marcadores de Empatia
                                                </label>
                                                <textarea
                                                    value={profile.linguisticTraits.empathyMarkers.join(
                                                        '\n',
                                                    )}
                                                    onChange={e =>
                                                        updateLinguisticTrait(
                                                            'empathyMarkers',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Uma por linha"
                                                    rows={4}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Táticas de Esclarecimento
                                                </label>
                                                <textarea
                                                    value={profile.linguisticTraits.clarificationTactics.join(
                                                        '\n',
                                                    )}
                                                    onChange={e =>
                                                        updateLinguisticTrait(
                                                            'clarificationTactics',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Uma por linha"
                                                    rows={4}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'intentions' && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="mb-3 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                            Modos de Intenção
                                        </h3>
                                        <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                            Configure o comportamento para cada tipo de intenção
                                        </p>

                                        <div className="space-y-4">
                                            {Object.entries(profile.intentModes).map(
                                                ([intent, mode]) => (
                                                    <div key={intent}>
                                                        <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                            {intent}
                                                        </label>
                                                        <textarea
                                                            value={mode}
                                                            onChange={e => {
                                                                const newModes = {
                                                                    ...profile.intentModes,
                                                                };
                                                                newModes[intent] = e.target.value;
                                                                updateField(
                                                                    'intentModes',
                                                                    newModes,
                                                                );
                                                            }}
                                                            rows={3}
                                                            readOnly
                                                            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                        />
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'principles' && (
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="mb-3 text-lg font-semibold text-[#2e241f] dark:text-[#F6F2EE]">
                                            Princípios e Regras
                                        </h3>
                                        <p className="mb-4 text-sm text-gray-600 dark:text-[#a8998a]">
                                            Defina os princípios que o assistente deve seguir
                                        </p>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Princípios
                                                </label>
                                                <textarea
                                                    value={profile.principles.join('\n')}
                                                    onChange={e =>
                                                        updateField(
                                                            'principles',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Um por linha"
                                                    rows={8}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                                    Evitar Sempre
                                                </label>
                                                <textarea
                                                    value={profile.avoid.join('\n')}
                                                    onChange={e =>
                                                        updateField(
                                                            'avoid',
                                                            e.target.value
                                                                .split('\n')
                                                                .filter(l => l.trim()),
                                                        )
                                                    }
                                                    placeholder="Um por linha"
                                                    rows={4}
                                                    readOnly
                                                    className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 cursor-not-allowed resize-none whitespace-pre-line dark:bg-[#201713] dark:text-[#a8998a] dark:border-[#271e19]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        {/* Footer com botão Salvar */}
                        <div className="border-t border-gray-200 bg-white p-6 dark:border-[#261e19] dark:bg-[#201713]">
                            <div className="flex justify-end">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-50"
                                >
                                    {saving ? 'Salvando...' : 'Salvar Alterações'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Novo Perfil */}
            {showNewProfileModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-20">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-8 shadow-xl dark:bg-[#201713]">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-[#2e241f] dark:text-[#F6F2EE]">
                                Novo Perfil de Assistente
                            </h2>
                            <button
                                onClick={() => setShowNewProfileModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                    Nome do Assistente *
                                </label>
                                <input
                                    type="text"
                                    value={newProfile.name}
                                    onChange={e =>
                                        setNewProfile({ ...newProfile, name: e.target.value })
                                    }
                                    placeholder="Ex: Sofia, Carlos, Assistente Virtual"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                    Tom de Comunicação *
                                </label>
                                <select
                                    value={newProfile.tone}
                                    onChange={e =>
                                        setNewProfile({
                                            ...newProfile,
                                            tone: e.target.value as AssistantProfileDTO['tone'],
                                        })
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                                >
                                    {toneOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                    Estilo de Fala
                                </label>
                                <textarea
                                    value={newProfile.speakingStyle}
                                    onChange={e =>
                                        setNewProfile({
                                            ...newProfile,
                                            speakingStyle: e.target.value,
                                        })
                                    }
                                    placeholder="Descreva como o assistente deve se comunicar..."
                                    rows={4}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                    Background da Persona
                                </label>
                                <textarea
                                    value={newProfile.personaBackground}
                                    onChange={e =>
                                        setNewProfile({
                                            ...newProfile,
                                            personaBackground: e.target.value,
                                        })
                                    }
                                    placeholder="Descreva a história e contexto do assistente..."
                                    rows={4}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-gray-900 dark:text-[#F6F2EE]">
                                    Estratégia de Vendas
                                </label>
                                <textarea
                                    value={newProfile.salesStrategy}
                                    onChange={e =>
                                        setNewProfile({
                                            ...newProfile,
                                            salesStrategy: e.target.value,
                                        })
                                    }
                                    placeholder="Descreva a abordagem de vendas..."
                                    rows={4}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-3">
                            <button
                                onClick={() => setShowNewProfileModal(false)}
                                className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() => {
                                    // TODO: Salvar novo perfil
                                    alert('Perfil criado com sucesso! (apenas visual)');
                                    setShowNewProfileModal(false);
                                }}
                                className="rounded-lg bg-gradient-to-r from-[#fab81c] to-[#ea5643] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
                            >
                                Criar Perfil
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
}
