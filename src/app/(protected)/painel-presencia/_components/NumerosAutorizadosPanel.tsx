'use client';

import { listAuthorizedPhonesAction, setAuthorizedPhoneAction } from '@/actions/presencia-phones';
import type { AuthorizedPhone } from '@/api/presencia-phones';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, LockKeyhole, Pencil, X } from 'lucide-react';
import { useState } from 'react';

const INPUT =
    'w-full rounded-lg border border-primary/15 bg-card px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60 disabled:cursor-not-allowed';

function applyPhoneMask(digits: string): string {
    const d = digits.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return `+55 (${d}`;
    if (d.length <= 3) return `+55 (${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 7) return `+55 (${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
    return `+55 (${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

function phoneToE164(masked: string): string {
    const digits = masked.replace(/\D/g, '');
    const local = digits.startsWith('55') ? digits.slice(2) : digits;
    return local.length === 11 ? `+55${local}` : '';
}

function e164ToMasked(e164: string): string {
    const digits = e164.replace(/\D/g, '');
    const local = digits.startsWith('55') ? digits.slice(2) : digits;
    return applyPhoneMask(local);
}

function MemberRow({ member }: { member: AuthorizedPhone }) {
    const queryClient = useQueryClient();
    const [editing, setEditing] = useState(false);
    const [input, setInput] = useState(member.phoneE164 ? e164ToMasked(member.phoneE164) : '');

    const save = useMutation({
        mutationFn: (phone: string | null) => setAuthorizedPhoneAction(member.id, phone),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['authorized-phones'] });
            setEditing(false);
        },
    });

    const handleSave = () => {
        const e164 = phoneToE164(input);
        if (!e164 && input.trim()) return;
        save.mutate(e164 || null);
    };

    const handleClear = () => {
        setInput('');
        save.mutate(null);
    };

    return (
        <div className="border-primary/15 bg-card flex items-center gap-4 rounded-lg border px-4 py-3">
            <div className="bg-secondary text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                {member.displayName.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-foreground truncate text-sm font-medium">{member.displayName}</p>
                {editing ? (
                    <div className="mt-1.5 flex items-center gap-2">
                        <input
                            autoFocus
                            className={INPUT + ' max-w-[220px]'}
                            placeholder="(45) 9 8765-4321"
                            value={input}
                            onChange={e => {
                                const raw = e.target.value.replace(/\D/g, '');
                                const local = raw.startsWith('55') ? raw.slice(2) : raw;
                                setInput(applyPhoneMask(local.slice(0, 11)));
                            }}
                            onKeyDown={e => {
                                if (e.key === 'Enter') handleSave();
                                if (e.key === 'Escape') setEditing(false);
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={save.isPending}
                            className="text-accent hover:text-accent/80 disabled:opacity-50"
                            aria-label="Confirmar"
                        >
                            {save.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Check className="h-4 w-4" />
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setEditing(false)}
                            className="text-muted-foreground hover:text-foreground"
                            aria-label="Cancelar"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                ) : (
                    <p className="text-muted-foreground mt-0.5 font-mono text-xs">
                        {member.phoneE164 ? e164ToMasked(member.phoneE164) : 'Sem número'}
                    </p>
                )}
            </div>
            {!editing && (
                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={() => {
                            setInput(member.phoneE164 ? e164ToMasked(member.phoneE164) : '');
                            setEditing(true);
                        }}
                        className="text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
                        aria-label="Editar número"
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {member.phoneE164 && (
                        <button
                            type="button"
                            onClick={handleClear}
                            disabled={save.isPending}
                            className="text-muted-foreground hover:text-destructive rounded p-1.5 transition-colors disabled:opacity-50"
                            aria-label="Remover número"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            )}
            {member.phoneE164 && !editing && (
                <span className="flex h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            )}
        </div>
    );
}

export function NumerosAutorizadosPanel() {
    const {
        data: members,
        isLoading,
        error,
    } = useQuery({
        queryKey: ['authorized-phones'],
        queryFn: listAuthorizedPhonesAction,
    });

    if (isLoading) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 items-center justify-center border">
                <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="border-primary/15 bg-card flex min-h-0 flex-1 flex-col items-center justify-center gap-3 border p-8">
                <div className="bg-muted flex h-12 w-12 items-center justify-center rounded-full">
                    <LockKeyhole className="text-muted-foreground h-6 w-6" />
                </div>
                <p className="text-foreground text-center font-medium">
                    Não foi possível carregar os números
                </p>
            </div>
        );
    }

    return (
        <div className="border-primary/15 bg-card flex min-h-0 w-full flex-1 flex-col border">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-8 sm:px-8">
                <h3 className="text-foreground mb-1 text-lg font-semibold">Números autorizados</h3>
                <p className="text-muted-foreground mb-6 text-sm">
                    Números de WhatsApp dos membros da equipe que a secretária está autorizada a
                    atender. Somente mensagens enviadas por estes números ativam o modo interno.
                </p>
                <div className="space-y-2">
                    {members?.map(m => (
                        <MemberRow key={m.id} member={m} />
                    ))}
                    {members?.length === 0 && (
                        <p className="text-muted-foreground text-sm">Nenhum membro encontrado.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
