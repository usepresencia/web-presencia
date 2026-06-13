/**
 * Sidebar com lista de perfis do assistente e ações de seleção, padrão e exclusão.
 *
 * @module ProfileListSidebar
 * @author presencia.com.br
 */
'use client';

import type { AssistantProfileListItem } from '@/api/assistant';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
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
    const [profileToDelete, setProfileToDelete] = useState<AssistantProfileListItem | null>(null);

    return (
        <>
            {/* Mobile: faixa horizontal com scroll */}
            <div className="border-border-light bg-card flex shrink-0 flex-col border-b md:hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <Image
                            src="/image/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            width={20}
                            height={20}
                            className="h-5 w-5 shrink-0 object-contain"
                        />
                        <h2 className="text-foreground text-base font-semibold">
                            Perfis de Assistente
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCreateProfile}
                        className="bg-primary-gradient text-primary-foreground shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium shadow-sm hover:opacity-90"
                    >
                        + Novo Perfil
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <div className="flex flex-nowrap gap-2 px-4 pt-1 pb-3">
                        {profileList.map(item => (
                            <div
                                key={item.id}
                                className={`flex max-w-50 min-w-40 shrink-0 flex-col rounded-lg border bg-white p-3 transition-colors ${
                                    selectedProfileId === item.id
                                        ? 'border-accent/50'
                                        : 'border-border-light'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelectProfile(item.id)}
                                    className="w-full text-left"
                                >
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="text-foreground truncate text-sm font-semibold">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="bg-muted text-foreground rounded-full px-1.5 py-0.5 text-xs font-medium">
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
                                            className={`text-muted-foreground hover:bg-background hover:text-foreground rounded p-1 ${selectedProfileId === item.id ? 'bg-card' : 'bg-muted'}`}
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
                                        className={`text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded p-1 ${selectedProfileId === item.id ? 'bg-card' : 'bg-muted'}`}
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
            <div className="border-border-light bg-muted hidden w-80 shrink-0 border-r md:block">
                <div className="p-6">
                    <div className="mb-4 flex items-center gap-2">
                        <Image
                            src="/image/icon-logo-presencia-v1.0.png"
                            alt="Presencia"
                            width={20}
                            height={20}
                            className="h-5 w-5 shrink-0 object-contain"
                        />
                        <h2 className="text-foreground text-lg font-semibold">
                            Perfis de Assistente
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onCreateProfile}
                        className="bg-primary-gradient text-primary-foreground mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium shadow-sm hover:opacity-90"
                    >
                        + Novo Perfil
                    </button>

                    <div className="space-y-2">
                        {profileList.map(item => (
                            <div
                                key={item.id}
                                className={`rounded-lg border bg-white p-4 transition-colors ${
                                    selectedProfileId === item.id
                                        ? 'border-accent/50'
                                        : 'border-border-light'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => onSelectProfile(item.id)}
                                    className="w-full text-left"
                                >
                                    <div className="mb-1 flex items-center gap-2">
                                        <span className="text-foreground font-semibold">
                                            {item.name}
                                        </span>
                                        {item.isDefault && (
                                            <span className="bg-muted text-foreground rounded-full px-2 py-0.5 text-xs font-medium">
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
                                            className={`text-muted-foreground hover:bg-background hover:text-foreground rounded p-1.5 ${selectedProfileId === item.id ? 'bg-card' : 'bg-muted'}`}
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
                                        className={`text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded p-1.5 ${selectedProfileId === item.id ? 'bg-card' : 'bg-muted'}`}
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
