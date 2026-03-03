/**
 * Tela de endereços do profissional: lista (GET), criar (POST), editar (PATCH), excluir (DELETE).
 * GET /professional/me/addresses, POST/PATCH/DELETE /professional/me/addresses(/:id).
 *
 * @module EnderecoForm
 * @author agendaflow.com.br
 */
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    professionalApi,
    type ProfessionalAddressDTO,
    type CreateAddressBody,
} from '@/lib/api-client';
import { inputClass, labelClass } from '@/lib/ui/form-styles';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { handleError, showToast } from '@/lib/errors/handler';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';

function formatAddressLine(addr: ProfessionalAddressDTO): string {
    const streetPart = [addr.street, addr.number].filter(Boolean).join(', ');
    const parts = [
        streetPart,
        addr.complement,
        addr.neighborhood,
        [addr.city, addr.state].filter(Boolean).join(' / '),
        addr.zipCode,
    ].filter(Boolean);
    return parts.join(' · ') || (addr.label ?? 'Endereço sem detalhes');
}

export function EnderecoForm() {
    const queryClient = useQueryClient();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
    const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [addressToDelete, setAddressToDelete] = useState<string | null>(null);

    const [label, setLabel] = useState('');
    const [street, setStreet] = useState('');
    const [number, setNumber] = useState('');
    const [complement, setComplement] = useState('');
    const [neighborhood, setNeighborhood] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zipCode, setZipCode] = useState('');

    const { data: addresses = [], isLoading } = useQuery({
        queryKey: ['professional', 'me', 'addresses'],
        queryFn: () => professionalApi.getAddresses(),
    });

    const createMutation = useMutation({
        mutationFn: (body: CreateAddressBody) => professionalApi.createAddress(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'me', 'addresses'] });
            showToast({ title: 'Endereço criado.', message: '', variant: 'success' });
            resetForm();
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível criar o endereço.' });
        },
    });

    const patchMutation = useMutation({
        mutationFn: ({ id, body }: { id: string; body: Partial<CreateAddressBody> }) =>
            professionalApi.patchAddress(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'me', 'addresses'] });
            showToast({ title: 'Endereço atualizado.', message: '', variant: 'success' });
            resetForm();
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível salvar.' });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => professionalApi.deleteAddress(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'me', 'addresses'] });
            showToast({ title: 'Endereço excluído.', message: '', variant: 'success' });
            setDeleteConfirmOpen(false);
            setAddressToDelete(null);
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível excluir.' });
        },
    });

    const resetForm = () => {
        setEditingId(null);
        setIsCreating(false);
        setLabel('');
        setStreet('');
        setNumber('');
        setComplement('');
        setNeighborhood('');
        setCity('');
        setState('');
        setZipCode('');
        setSaveConfirmOpen(false);
    };

    const fillForm = (addr: ProfessionalAddressDTO) => {
        setLabel(addr.label ?? '');
        setStreet(addr.street ?? '');
        setNumber(addr.number ?? '');
        setComplement(addr.complement ?? '');
        setNeighborhood(addr.neighborhood ?? '');
        setCity(addr.city ?? '');
        setState(addr.state ?? '');
        setZipCode(addr.zipCode ?? '');
    };

    const openCreate = () => {
        resetForm();
        setIsCreating(true);
    };

    const openEdit = (addr: ProfessionalAddressDTO) => {
        setEditingId(addr.id);
        setIsCreating(false);
        fillForm(addr);
    };

    const hasFormValues =
        label.trim() ||
        street.trim() ||
        number.trim() ||
        complement.trim() ||
        neighborhood.trim() ||
        city.trim() ||
        state.trim() ||
        zipCode.trim();

    const handleConfirmSave = () => {
        const body: CreateAddressBody = {
            street: street.trim(),
            city: city.trim(),
            state: state.trim().slice(0, 2),
            label: label.trim() || undefined,
            number: number.trim() || undefined,
            complement: complement.trim() || undefined,
            neighborhood: neighborhood.trim() || undefined,
            zipCode: zipCode.trim() || undefined,
        };
        if (editingId) {
            patchMutation.mutate({ id: editingId, body });
        } else {
            createMutation.mutate(body);
        }
        setSaveConfirmOpen(false);
    };

    const handleCancelForm = () => {
        if (hasFormValues) {
            setDiscardConfirmOpen(true);
        } else {
            resetForm();
        }
    };

    const discardAndClose = () => {
        resetForm();
        setDiscardConfirmOpen(false);
    };

    const saving = createMutation.isPending || patchMutation.isPending;

    const showForm = isCreating || editingId !== null;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="mb-3 text-lg font-semibold text-foreground">Endereços</h3>
                <p className="mb-4 text-sm text-muted-foreground">
                    Endereços do seu estabelecimento ou de atendimento.
                </p>

                <div className="mb-4 flex justify-between gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={openCreate}
                        disabled={showForm}
                    >
                        <Plus className="mr-1 h-4 w-4" />
                        Novo endereço
                    </Button>
                </div>

                {showForm && (
                    <form
                        onSubmit={e => {
                            e.preventDefault();
                            if (hasFormValues && street.trim() && city.trim() && state.trim())
                                setSaveConfirmOpen(true);
                        }}
                        className="mb-6 space-y-4 rounded-xl border border-primary/15 bg-muted/30 p-4"
                    >
                        <div>
                            <label htmlFor="addr-label" className={labelClass}>
                                Rótulo (opcional)
                            </label>
                            <input
                                id="addr-label"
                                type="text"
                                value={label}
                                onChange={e => setLabel(e.target.value)}
                                placeholder="Ex.: Sede, Filial"
                                maxLength={50}
                                className={inputClass}
                            />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                                <label htmlFor="addr-street" className={labelClass}>
                                    Rua <span className="text-destructive">*</span>
                                </label>
                                <input
                                    id="addr-street"
                                    type="text"
                                    value={street}
                                    onChange={e => setStreet(e.target.value)}
                                    placeholder="Rua, avenida"
                                    maxLength={200}
                                    className={inputClass}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="addr-number" className={labelClass}>
                                    Número
                                </label>
                                <input
                                    id="addr-number"
                                    type="text"
                                    value={number}
                                    onChange={e => setNumber(e.target.value)}
                                    placeholder="Nº"
                                    maxLength={20}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="addr-complement" className={labelClass}>
                                    Complemento
                                </label>
                                <input
                                    id="addr-complement"
                                    type="text"
                                    value={complement}
                                    onChange={e => setComplement(e.target.value)}
                                    placeholder="Sala, andar"
                                    maxLength={100}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="addr-neighborhood" className={labelClass}>
                                    Bairro
                                </label>
                                <input
                                    id="addr-neighborhood"
                                    type="text"
                                    value={neighborhood}
                                    onChange={e => setNeighborhood(e.target.value)}
                                    placeholder="Bairro"
                                    maxLength={100}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                                <label htmlFor="addr-zipCode" className={labelClass}>
                                    CEP
                                </label>
                                <input
                                    id="addr-zipCode"
                                    type="text"
                                    value={zipCode}
                                    onChange={e => setZipCode(e.target.value)}
                                    placeholder="00000-000"
                                    maxLength={20}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="addr-city" className={labelClass}>
                                    Cidade <span className="text-destructive">*</span>
                                </label>
                                <input
                                    id="addr-city"
                                    type="text"
                                    value={city}
                                    onChange={e => setCity(e.target.value)}
                                    placeholder="Cidade"
                                    maxLength={100}
                                    className={inputClass}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="addr-state" className={labelClass}>
                                    UF <span className="text-destructive">*</span>
                                </label>
                                <input
                                    id="addr-state"
                                    type="text"
                                    value={state}
                                    onChange={e => setState(e.target.value.slice(0, 2).toUpperCase())}
                                    placeholder="UF"
                                    maxLength={2}
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>
                        <div className="flex justify-between gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCancelForm}
                                disabled={saving}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                onClick={() =>
                                    street.trim() &&
                                    city.trim() &&
                                    state.trim() &&
                                    setSaveConfirmOpen(true)
                                }
                                disabled={
                                    saving ||
                                    !street.trim() ||
                                    !city.trim() ||
                                    !state.trim()
                                }
                            >
                                {saving ? 'Salvando…' : 'Salvar'}
                            </Button>
                        </div>
                    </form>
                )}

                {isLoading ? (
                    <p className="text-sm text-muted-foreground">Carregando endereços…</p>
                ) : addresses.length === 0 && !showForm ? (
                    <div className="rounded-xl border border-primary/15 bg-card py-8 text-center">
                        <MapPin className="mx-auto mb-2 h-10 w-10 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            Nenhum endereço cadastrado.
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-3"
                            onClick={openCreate}
                        >
                            <Plus className="mr-1 h-4 w-4" />
                            Novo endereço
                        </Button>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {addresses.map(addr => (
                            <li
                                key={addr.id}
                                className="flex flex-col gap-2 rounded-xl border border-primary/15 bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <p className="min-w-0 text-sm text-foreground">
                                    {formatAddressLine(addr)}
                                </p>
                                <div className="flex shrink-0 gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => openEdit(addr)}
                                        disabled={showForm}
                                    >
                                        <Pencil className="mr-1 h-4 w-4" />
                                        Editar
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => {
                                            setAddressToDelete(addr.id);
                                            setDeleteConfirmOpen(true);
                                        }}
                                        disabled={deleteMutation.isPending}
                                    >
                                        <Trash2 className="mr-1 h-4 w-4" />
                                        Excluir
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <ConfirmationDialog
                open={saveConfirmOpen}
                onOpenChange={setSaveConfirmOpen}
                title="Salvar alterações?"
                description={
                    editingId
                        ? 'As alterações no endereço serão salvas.'
                        : 'O novo endereço será criado.'
                }
                confirmLabel="Salvar"
                onConfirm={handleConfirmSave}
            />

            <ConfirmationDialog
                open={discardConfirmOpen}
                onOpenChange={setDiscardConfirmOpen}
                title="Descartar alterações?"
                description="As alterações não salvas serão perdidas. Deseja continuar?"
                cancelLabel="Manter"
                confirmLabel="Descartar"
                variant="destructive"
                onConfirm={discardAndClose}
            />

            <ConfirmationDialog
                open={deleteConfirmOpen}
                onOpenChange={open => {
                    if (!open) {
                        setDeleteConfirmOpen(false);
                        setAddressToDelete(null);
                    }
                }}
                title="Excluir endereço?"
                description="Esta ação não pode ser desfeita."
                cancelLabel="Cancelar"
                confirmLabel="Excluir"
                variant="destructive"
                onConfirm={() => {
                    if (addressToDelete) deleteMutation.mutate(addressToDelete);
                }}
            />
        </div>
    );
}