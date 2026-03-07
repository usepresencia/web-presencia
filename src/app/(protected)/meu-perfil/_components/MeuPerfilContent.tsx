/**
 * Conteúdo principal da página Meu Perfil: header + sidebar + painel (abas + tabela).
 *
 * @module MeuPerfilContent
 * @author agendaflow.com.br
 */
'use client';

import { professionalApi } from '@/lib/api-client';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { MeuPerfilDetailPanel } from './MeuPerfilDetailPanel';
import { MeuPerfilSidebar } from './MeuPerfilSidebar';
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
        <div className="bg-muted flex h-full flex-col">
            <ProfilePhotoModal
                open={photoModalOpen}
                onClose={() => setPhotoModalOpen(false)}
                profile={profile ?? null}
            />

            <div className="border-border-light bg-card relative z-20 border-b p-6 shadow-sm">
                <div className="min-w-0">
                    <h1 className="text-foreground text-2xl font-bold">Meu Perfil</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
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
