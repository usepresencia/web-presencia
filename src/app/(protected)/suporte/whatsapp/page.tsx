'use client';

import { isInternalUser } from '@/lib/auth/auth.utils';
import { handleError, showToast } from '@/lib/errors/handler';
import { useAuth } from '@/lib/providers/AuthProvider';
import { Button } from '@/lib/ui/button';
import { Check, Loader2, Pencil, Star, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
    useCreateDirectConnection,
    useDeleteConnection,
    usePatchConnection,
    useSandboxConnections,
    useSetDefaultConnection,
} from './_hooks/useSandboxConnections';

function ConnectionList() {
    const { data: connections = [], isLoading } = useSandboxConnections();
    const { mutate: deleteConnection, isPending: isDeleting } = useDeleteConnection();
    const { mutate: setDefault, isPending: isSettingDefault } = useSetDefaultConnection();
    const { mutate: patchConnection, isPending: isPatching } = usePatchConnection();

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const startEdit = (id: string, current: string | null | undefined) => {
        setEditingId(id);
        setEditingName(current ?? '');
        setTimeout(() => inputRef.current?.focus(), 0);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingName('');
    };

    const confirmEdit = (id: string) => {
        patchConnection(
            { id, body: { displayName: editingName.trim() || null } },
            {
                onSuccess: () => cancelEdit(),
                onError: err => handleError(err, { toast: true }),
            },
        );
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                {[1, 2, 3].map(i => (
                    <div key={i} className="bg-muted h-20 animate-pulse rounded-lg" />
                ))}
            </div>
        );
    }

    if (!connections || connections.length === 0) {
        return (
            <p className="text-muted-foreground py-8 text-center text-sm">
                Nenhuma conexão cadastrada.
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            {connections.map(conn => {
                const isEditing = editingId === conn.id;
                return (
                    <div
                        key={conn.id}
                        className="border-border-light bg-card flex items-center justify-between rounded-lg border p-3"
                    >
                        <div className="min-w-0 flex-1">
                            {isEditing ? (
                                <div className="flex items-center gap-1.5">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={editingName}
                                        onChange={e => setEditingName(e.target.value)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') confirmEdit(conn.id);
                                            if (e.key === 'Escape') cancelEdit();
                                        }}
                                        placeholder="Nome da conexão"
                                        className="border-input bg-background focus-visible:ring-ring min-w-0 flex-1 rounded border px-2 py-0.5 text-sm focus-visible:ring-1 focus-visible:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => confirmEdit(conn.id)}
                                        disabled={isPatching}
                                        className="text-primary hover:text-primary/80 shrink-0 disabled:opacity-50"
                                        title="Confirmar"
                                    >
                                        {isPatching ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Check className="h-4 w-4" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={cancelEdit}
                                        disabled={isPatching}
                                        className="text-muted-foreground hover:text-foreground shrink-0 disabled:opacity-50"
                                        title="Cancelar"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-1.5">
                                    <p className="text-foreground text-sm font-medium">
                                        {conn.displayName || conn.phoneNumberMasked || 'Sem nome'}
                                    </p>
                                    {conn.isDefault && (
                                        <Star className="fill-primary text-primary h-4 w-4 shrink-0" />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => startEdit(conn.id, conn.displayName)}
                                        className="text-muted-foreground hover:text-foreground ml-0.5 shrink-0 transition-colors"
                                        title="Editar nome"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                Tipo: {conn.connectionType} · Status: {conn.status}
                            </p>
                        </div>
                        {!isEditing && (
                            <div className="ml-3 flex shrink-0 gap-2">
                                {!conn.isDefault && (
                                    <button
                                        type="button"
                                        disabled={isSettingDefault}
                                        onClick={() =>
                                            setDefault(conn.id, {
                                                onError: err => handleError(err, { toast: true }),
                                            })
                                        }
                                        className="text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                                        title="Definir como padrão"
                                    >
                                        <Star className="h-4 w-4" />
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={isDeleting}
                                    onClick={() =>
                                        deleteConnection(conn.id, {
                                            onError: err => handleError(err, { toast: true }),
                                        })
                                    }
                                    className="text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                                    title="Remover conexão"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function CreateConnectionForm() {
    const [wabaId, setWabaId] = useState('');
    const [phoneNumberId, setPhoneNumberId] = useState('');
    const [displayName, setDisplayName] = useState('');
    const { mutate: create, isPending } = useCreateDirectConnection();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        create(
            { waba_id: wabaId, phone_number_id: phoneNumberId, displayName: displayName.trim() },
            {
                onSuccess: () => {
                    showToast({
                        title: 'Sucesso',
                        message: 'Conexão criada.',
                        variant: 'success',
                    });
                    setWabaId('');
                    setPhoneNumberId('');
                    setDisplayName('');
                },
                onError: err => handleError(err, { toast: true }),
            },
        );
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="displayName">
                    Nome de exibição
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="displayName"
                    placeholder="Ex.: Número Principal"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="wabaId">
                    WABA ID
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="wabaId"
                    placeholder="123456789"
                    value={wabaId}
                    onChange={e => setWabaId(e.target.value)}
                    required
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label className="text-foreground text-sm font-medium" htmlFor="phoneNumberId">
                    Phone Number ID
                </label>
                <input
                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                    id="phoneNumberId"
                    placeholder="987654321"
                    value={phoneNumberId}
                    onChange={e => setPhoneNumberId(e.target.value)}
                    required
                />
            </div>
            <Button type="submit" disabled={isPending} className="self-start">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Conectar
            </Button>
        </form>
    );
}

export default function SuporteWhatsAppPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !isInternalUser(user)) {
            router.replace('/dashboard');
        }
    }, [user, isLoading, router]);

    if (isLoading || !isInternalUser(user)) return null;

    return (
        <div className="flex flex-1 flex-col gap-6 p-6">
            <div>
                <h1 className="text-foreground text-xl font-semibold">
                    WhatsApp · Conexões Sandbox
                </h1>
                <p className="text-muted-foreground mt-1 text-sm">
                    Gerencie as conexões WhatsApp diretas (platform_exclusive) no ambiente de
                    sandbox.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-3">
                    <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                        Conexões
                    </h2>
                    <ConnectionList />
                </div>

                <div className="flex flex-col gap-3">
                    <h2 className="text-foreground text-sm font-semibold tracking-wide uppercase">
                        Adicionar conexão
                    </h2>
                    <div className="border-border-light bg-card rounded-lg border p-4">
                        <CreateConnectionForm />
                    </div>
                </div>
            </div>
        </div>
    );
}
