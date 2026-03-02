/**
 * Abas do perfil do profissional: Biografia e Endereço. Salvar chama PATCH /professional/me (sem senha).
 *
 * @module PerfilTabs
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { professionalApi, type ProfessionalProfile } from '@/lib/api-client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/lib/ui/tabs';
import { BiografiaForm } from './BiografiaForm';
import { EnderecoForm } from './EnderecoForm';
import { handleError, showToast } from '@/lib/errors/handler';

const TABS = [
    { id: 'biografia', label: 'Biografia' },
    { id: 'endereco', label: 'Endereço' },
] as const;

type TabId = (typeof TABS)[number]['id'];

const triggerClassName =
    'relative rounded-none border-0 bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground after:absolute after:inset-x-0 after:bottom-0 after:-mb-px after:h-0.5 after:bg-transparent hover:rounded-t-md hover:bg-primary/30 hover:text-foreground data-[state=active]:rounded-t-md data-[state=active]:border-t data-[state=active]:border-primary/30 data-[state=active]:bg-primary/30 data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:after:bg-primary';

interface PerfilTabsProps {
    /** Quando true, não aplica borda/card no container (uso dentro do card da sidebar). */
    embedded?: boolean;
}

export function PerfilTabs({ embedded }: PerfilTabsProps) {
    const [activeTab, setActiveTab] = useState<TabId>('biografia');
    const queryClient = useQueryClient();

    const { data: profile, isLoading } = useQuery({
        queryKey: ['professional', 'me'],
        queryFn: () => professionalApi.getMyProfile(),
        retry: false,
    });

    const patchMutation = useMutation({
        mutationFn: (body: Partial<ProfessionalProfile>) => professionalApi.patchMyProfile(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'me'] });
            showToast({ title: 'Perfil atualizado.', message: '', variant: 'success' });
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível salvar.' });
        },
    });

    /** Salva apenas campos permitidos (bio, name, phone, photoUrl); nunca envia senha para a API. */
    const handleSaveBiografia = (payload: {
        bio?: string | null;
        name?: string;
        phone?: string;
        photoUrl?: string | null;
    }) => {
        patchMutation.mutate(payload);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[200px] items-center justify-center">
                <p className="text-muted-foreground">Carregando…</p>
            </div>
        );
    }

    const profileData = (profile ?? {}) as ProfessionalProfile;

    return (
        <div className={`flex flex-col ${embedded ? '' : 'border border-primary/15 bg-card'}`}>
            <Tabs
                value={activeTab}
                onValueChange={v => setActiveTab(v as TabId)}
                className="flex flex-col flex-1 min-h-0 w-full"
            >
                <div className="flex-shrink-0 px-4 pt-4 pb-0 sm:px-6">
                    <TabsList className="h-auto min-w-0 flex-1 justify-start gap-1 rounded-none bg-transparent px-0 py-0 text-foreground">
                        {TABS.map(tab => (
                            <TabsTrigger
                                key={tab.id}
                                value={tab.id}
                                className={triggerClassName}
                            >
                                {tab.label}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="h-px w-[60%] bg-primary/30" aria-hidden />
                </div>

                <div className="flex-1 overflow-y-auto">
                    <div className="px-4 pt-4 pb-8 sm:px-8">
                        <TabsContent value="biografia" className="mt-0">
                            <BiografiaForm
                                profile={profileData}
                                onSave={handleSaveBiografia}
                                saving={patchMutation.isPending}
                            />
                        </TabsContent>
                        <TabsContent value="endereco" className="mt-0">
                            <EnderecoForm />
                        </TabsContent>
                    </div>
                </div>
            </Tabs>
        </div>
    );
}
