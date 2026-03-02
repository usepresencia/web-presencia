/**
 * Sidebar da página Meu Perfil: card com foto, nome, role e abas (Dados Pessoais, Endereço).
 * Clique na foto chama onOpenPhotoModal (modal de alterar foto é renderizado no Content).
 *
 * @module MeuPerfilSidebar
 * @author agendaflow.com.br
 */
'use client';

import Image from 'next/image';
import type { User } from '@/lib/auth/auth.types';
import type { ProfessionalProfile } from '@/lib/api-client';
import { getOptimizedImageUrl } from '@/app/(protected)/servicos/_utils/cloudinary';
import { PerfilTabs } from './PerfilTabs';

const ROLE_LABELS: Record<string, string> = {
    admin: 'Administrador',
    user: 'Recepção',
};

function getRoleLabel(role: string | undefined): string {
    if (!role) return 'Recepção';
    return ROLE_LABELS[role] ?? role;
}

interface MeuPerfilSidebarProps {
    user: User | null;
    profile?: ProfessionalProfile | null;
    onOpenPhotoModal?: () => void;
}

export function MeuPerfilSidebar({ user, profile, onOpenPhotoModal }: MeuPerfilSidebarProps) {
    const displayName = user?.name ?? 'Usuário';
    const roleLabel = getRoleLabel(user?.role);

    const avatarUrl = profile?.photoUrl ?? user?.avatarUrl ?? user?.avatar;
    const avatarSrc = avatarUrl ? getOptimizedImageUrl(avatarUrl, { width: 160 }) : '';

    const avatarNode = avatarSrc ? (
        <Image
            src={avatarSrc}
            alt={displayName}
            width={80}
            height={80}
            className="h-20 w-20 shrink-0 rounded-full object-cover"
            unoptimized
        />
    ) : (
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary-gradient text-2xl font-semibold text-primary-foreground">
            {displayName.charAt(0).toUpperCase() || 'U'}
        </div>
    );

    const avatar = (
        <button
            type="button"
            onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onOpenPhotoModal?.();
            }}
            className="cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Alterar foto de perfil"
        >
            {avatarNode}
        </button>
    );

    const cardBlock = (
        <div className="flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-primary/15 bg-card shadow-sm">
            <div className="flex flex-shrink-0 flex-col items-center p-6">
                {avatar}
                <p className="mt-3 text-center font-semibold text-foreground">{displayName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{roleLabel}</p>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden border-t border-primary/15">
                <PerfilTabs embedded />
            </div>
        </div>
    );

    return (
        <>
            <div className="flex flex-shrink-0 flex-col border-b border-border-light bg-card md:hidden">
                <div className="flex items-center gap-3 px-4 py-3">
                    {avatar}
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-foreground">{displayName}</p>
                        <p className="text-sm text-muted-foreground">{roleLabel}</p>
                    </div>
                </div>
                <div className="border-t border-border-light px-4 py-4">
                    <PerfilTabs embedded />
                </div>
            </div>

            <div className="hidden w-[420px] flex-shrink-0 flex-col border-r border-border-light bg-muted md:flex md:max-w-[420px]">
                <div className="flex flex-1 flex-col justify-center min-h-0 overflow-hidden p-6">
                    {cardBlock}
                </div>
            </div>
        </>
    );
}
