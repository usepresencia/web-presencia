'use client';

import {
    deleteEmailIntegrationConnectionAction,
    getEmailIntegrationAuthUrlAction,
    getEmailIntegrationConnectionsAction,
} from '@/actions/email-integration';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Mail, Trash2 } from 'lucide-react';

const PROVIDER_LABELS: Record<string, string> = {
    gmail: 'Gmail',
    outlook: 'Outlook',
};

export function EmailIntegrationSection() {
    const queryClient = useQueryClient();

    const { data: connections = [], isLoading } = useQuery({
        queryKey: ['email-integration', 'connections'],
        queryFn: getEmailIntegrationConnectionsAction,
    });

    const connectMutation = useMutation({
        mutationFn: async (provider: 'gmail' | 'outlook') => {
            const { url } = await getEmailIntegrationAuthUrlAction(provider);
            window.location.href = url;
        },
    });

    const disconnectMutation = useMutation({
        mutationFn: (id: string) => deleteEmailIntegrationConnectionAction(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['email-integration'] }),
    });

    return (
        <div className="mt-8">
            <h3 className="text-foreground mb-1 text-base font-semibold">Integração de e-mail</h3>
            <p className="text-muted-foreground mb-4 text-sm">
                Conecte seu e-mail para que a Secretária detecte reuniões automaticamente e bloqueie
                sua agenda.
            </p>

            {isLoading ? (
                <div className="flex items-center gap-2">
                    <Loader2 className="text-muted-foreground h-4 w-4 animate-spin" />
                    <span className="text-muted-foreground text-sm">Carregando...</span>
                </div>
            ) : (
                <div className="space-y-3">
                    {(['gmail', 'outlook'] as const).map(provider => {
                        const conn = connections.find(c => c.provider === provider);
                        return (
                            <div
                                key={provider}
                                className="border-primary/15 bg-card flex items-center justify-between rounded-lg border px-4 py-3"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="bg-muted flex h-9 w-9 items-center justify-center rounded-full">
                                        <Mail className="text-muted-foreground h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-foreground text-sm font-medium">
                                            {PROVIDER_LABELS[provider]}
                                        </p>
                                        <p className="text-muted-foreground text-xs">
                                            {conn ? 'Conectado' : 'Não conectado'}
                                        </p>
                                    </div>
                                </div>

                                {conn ? (
                                    <button
                                        type="button"
                                        onClick={() => disconnectMutation.mutate(conn.id)}
                                        disabled={disconnectMutation.isPending}
                                        className="text-muted-foreground hover:text-destructive flex items-center gap-1.5 text-xs transition-colors disabled:opacity-50"
                                    >
                                        {disconnectMutation.isPending ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            <Trash2 className="h-3.5 w-3.5" />
                                        )}
                                        Desconectar
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => connectMutation.mutate(provider)}
                                        disabled={connectMutation.isPending}
                                        className="bg-primary-gradient text-primary-foreground rounded-lg px-3 py-1.5 text-xs font-medium hover:opacity-90 disabled:opacity-50"
                                    >
                                        {connectMutation.isPending ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            'Conectar'
                                        )}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
