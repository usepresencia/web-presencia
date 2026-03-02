/**
 * Conteúdo principal da página Meu Perfil: header + sidebar + painel (abas + tabela).
 *
 * @module MeuPerfilContent
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/providers/AuthProvider';
import { professionalApi } from '@/lib/api-client';
import { MeuPerfilSidebar } from './MeuPerfilSidebar';
import { MeuPerfilDetailPanel } from './MeuPerfilDetailPanel';
import { ProfilePhotoModal } from './ProfilePhotoModal';

export function MeuPerfilContent() {
    const { user } = useAuth();
    const [photoModalOpen, setPhotoModalOpen] = useState(false);
    const { data: profile } = useQuery({
        queryKey: ['professional', 'me'],
        queryFn: () => professionalApi.getMyProfile(),
        retry: false,
    });

    return (
        <div className="flex h-full flex-col bg-muted">
            <ProfilePhotoModal
                open={photoModalOpen}
                onClose={() => setPhotoModalOpen(false)}
                profile={profile ?? null}
            />

            <div className="relative z-20 border-b border-border-light bg-card p-6 shadow-sm">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-foreground">Meu Perfil</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Configure aqui as informações da sua conta.
                    </p>
                </div>
            </div>

            <div className="relative z-0 flex min-h-0 flex-1 flex-col md:flex-row">
                <div className="relative z-0 flex-shrink-0">
                    <MeuPerfilSidebar
                        user={user}
                        profile={profile ?? null}
                        onOpenPhotoModal={() => setPhotoModalOpen(true)}
                    />
                </div>
                <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <MeuPerfilDetailPanel />
                </div>
            </div>
        </div>
    );
}
