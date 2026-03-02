/**
 * Sidebar da página Meu Perfil: card com foto, nome, role e abas (Dados Pessoais, Endereço).
 * Clique na foto chama onOpenPhotoModal (modal de alterar foto é renderizado no Content).
 *
 * @module MeuPerfilSidebar
 * @author agendaflow.com.br
 */
'use client';

import { getOptimizedImageUrl } from '@/app/(protected)/servicos/_utils/cloudinary';
import type { ProfessionalProfile } from '@/lib/api-client';
import type { User } from '@/lib/auth/auth.types';
import Image from 'next/image';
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
        <div className="bg-primary-gradient text-primary-foreground flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-semibold">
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
            className="focus:ring-primary cursor-pointer rounded-full focus:ring-2 focus:ring-offset-2 focus:outline-none"
            aria-label="Alterar foto de perfil"
        >
            {avatarNode}
        </button>
    );

    const cardBlock = (
        <div className="border-primary/15 bg-card flex max-h-full w-full flex-col overflow-hidden rounded-xl border shadow-sm">
            <div className="flex flex-shrink-0 flex-col items-center p-6">
                {avatar}
                <p className="text-foreground mt-3 text-center font-semibold">{displayName}</p>
                <p className="text-muted-foreground mt-1 text-sm">{roleLabel}</p>
            </div>
            <div className="border-primary/15 min-h-0 flex-1 overflow-hidden border-t">
                <PerfilTabs embedded />
            </div>
        </div>
    );

    return (
        <>
            <div className="border-border-light bg-card flex flex-shrink-0 flex-col border-b md:hidden">
                <div className="flex items-center gap-3 px-4 py-3">
                    {avatar}
                    <div className="min-w-0 flex-1">
                        <p className="text-foreground truncate font-semibold">{displayName}</p>
                        <p className="text-muted-foreground text-sm">{roleLabel}</p>
                    </div>
                </div>
                <div className="border-border-light border-t px-4 py-4">
                    <PerfilTabs embedded />
                </div>
            </div>

            <div className="border-border-light bg-muted hidden w-[420px] flex-shrink-0 flex-col border-r md:flex md:max-w-[420px]">
                <div className="flex min-h-0 flex-1 flex-col justify-center overflow-hidden p-6">
                    {cardBlock}
                </div>
            </div>
        </>
    );
}
