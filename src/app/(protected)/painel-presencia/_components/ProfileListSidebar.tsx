/**
 * Sidebar com lista de perfis do assistente e ações de seleção, padrão e exclusão.
 *
 * @module ProfileListSidebar
 * @author agendaflow.com.br
 */
'use client';

import type { AssistantProfileListItem } from '@/lib/api-client';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface ProfileListSidebarProps {
    profileList: AssistantProfileListItem[];
    selectedProfileId: string | null;
    onSelectProfile: (id: string) => void;
    onSetDefault: (id: string) => void;
    onDeleteProfile: (id: string) => void;
    onCreateProfile: () => void;
}

export function ProfileListSidebar({
    profileList,
    selectedProfileId,
    onSelectProfile,
    onSetDefault,
    onDeleteProfile,
    onCreateProfile,
}: ProfileListSidebarProps) {
    const [profileToDelete, setProfileToDelete] =
        useState<AssistantProfileListItem | null>(null);

    return (
        <>
            {/* Mobile: faixa horizontal com scroll */}
            <div className="flex flex-shrink-0 flex-col border-b border-border-light bg-white md:hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <img
                            src="/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            className="h-5 w-5 shrink-0 object-contain"
                        />
                        <h2 className="text-base font-semibold text-foreground">
                            Perfis de Assistente
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCreateProfile}
                        className="shrink-0 rounded-lg bg-primary-gradient px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:opacity-90"
                    >
                        + Novo Perfil
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <div className="flex flex-nowrap gap-2 px-4 pb-3 pt-1">
                        {profileList.map(item => (
                            <div
                                key={item.id}
                                className={`flex min-w-[160px] max-w-[200px] flex-shrink-0 flex-col rounded-lg border p-3 transition-colors ${selectedProfileId === item.id
                                        ? 'border-accent bg-secondary'
                                        : 'border-border-light bg-muted'
                                    }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelectProfile(item.id)}
                                    className="w-full text-left"
                                >
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="truncate text-sm font-semibold text-foreground">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium text-foreground">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                </button>
                                <div className="mt-2 flex items-center gap-1">
                                    {!item.isDefault && (
                                        <button
                                            type="button"
                                            onClick={e => {
                                                e.stopPropagation();
                                                onSetDefault(item.id);
                                            }}
                                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                            title="Definir como padrão"
                                        >
                                            <Star className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={e => {
                                            e.stopPropagation();
                                            setProfileToDelete(item);
                                        }}
                                        className="rounded p-1 text-gray-500 hover:bg-destructive/10 hover:text-destructive"
                                        title="Excluir"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Desktop: sidebar vertical */}
            <div className="hidden w-80 flex-shrink-0 border-r border-border-light bg-muted md:block">
                <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <img
                            src="/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            className="h-5 w-5 shrink-0 object-contain"
                        />
                        <h2 className="text-lg font-semibold text-foreground">
                            Perfis de Assistente
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCreateProfile}
                        className="mb-6 w-full rounded-lg bg-primary-gradient px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90"
                    >
                        + Novo Perfil
                    </button>

                    <div className="space-y-2">
                        {profileList.map(item => (
                            <div
                                key={item.id}
                                className={`rounded-lg border p-4 transition-colors ${selectedProfileId === item.id
                                        ? 'border-accent bg-secondary'
                                        : 'border-border-light bg-muted hover:bg-muted'
                                    }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelectProfile(item.id)}
                                    className="w-full text-left"
                                >
                                    <div className="mb-1 flex items-center gap-2">
                                        <span className="font-semibold text-foreground">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                                                Default
                                            </span>
                                        )}
                                    </div>
                                </button>
                                <div className="mt-2 flex items-center gap-1">
                                    {!item.isDefault && (
                                        <button
                                            type="button"
                                            onClick={e => {
                                                e.stopPropagation();
                                                onSetDefault(item.id);
                                            }}
                                            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                            title="Definir como padrão"
                                        >
                                            <Star className="h-4 w-4" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={e => {
                                            e.stopPropagation();
                                            setProfileToDelete(item);
                                        }}
                                        className="rounded p-1.5 text-gray-500 hover:bg-destructive/10 hover:text-destructive"
                                        title="Excluir"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <ConfirmationDialog
                open={!!profileToDelete}
                onOpenChange={open => !open && setProfileToDelete(null)}
                title="Excluir perfil?"
                description={
                    profileToDelete
                        ? `Excluir o perfil "${profileToDelete.name}"? O último perfil não pode ser removido.`
                        : ''
                }
                confirmLabel="Excluir"
                cancelLabel="Cancelar"
                onConfirm={() => {
                    if (profileToDelete) {
                        onDeleteProfile(profileToDelete.id);
                        setProfileToDelete(null);
                    }
                }}
                variant="destructive"
                icon={<Trash2 className="opacity-80" size={16} strokeWidth={2} />}
            />
        </>
    );
}
