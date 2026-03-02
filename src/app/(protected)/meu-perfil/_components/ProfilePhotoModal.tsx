/**
 * Modal para alterar a foto de perfil do profissional (Cloudinary + PATCH).
 * Clique na foto abre seletor de arquivo; ícone de lixeira no hover para remover.
 * Confirmação antes de salvar; toasts de sucesso/erro.
 *
 * @module ProfilePhotoModal
 * @author agendaflow.com.br
 */
'use client';

import {
    deleteCloudinaryImage,
    getOptimizedImageUrl,
    isCloudinaryUrl,
    uploadImage,
    validateImageFile,
} from '@/app/(protected)/servicos/_utils/cloudinary';
import type { ProfessionalProfile } from '@/lib/api-client';
import { professionalApi } from '@/lib/api-client';
import { handleError, showToast } from '@/lib/errors/handler';
import { Services as ServicesMessages } from '@/lib/errors/messages';
import { Button } from '@/lib/ui/button';
import { ConfirmationDialog } from '@/lib/ui/confirmation-dialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ProfilePhotoModalProps {
    open: boolean;
    onClose: () => void;
    profile: ProfessionalProfile | null | undefined;
}

export function ProfilePhotoModal({ open, onClose, profile }: ProfilePhotoModalProps) {
    const [photoUrlLocal, setPhotoUrlLocal] = useState(profile?.photoUrl ?? '');
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();

    const patchMutation = useMutation({
        mutationFn: (body: { photoUrl?: string | null }) => professionalApi.patchMyProfile(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'me'] });
            showToast({ title: 'Foto atualizada.', message: '', variant: 'success' });
            setSaveConfirmOpen(false);
            onClose();
        },
        onError: err => {
            handleError(err, { toast: true, message: 'Não foi possível atualizar a foto.' });
        },
    });

    useEffect(() => {
        if (open) {
            setPhotoUrlLocal(profile?.photoUrl ?? '');
            setUploadError(null);
        }
    }, [open, profile?.photoUrl]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        const validationError = validateImageFile(file);
        if (validationError) {
            setUploadError(validationError);
            showToast({ title: validationError, message: '', variant: 'error' });
            return;
        }

        setUploadError(null);
        setUploading(true);
        try {
            if (photoUrlLocal && isCloudinaryUrl(photoUrlLocal)) {
                try {
                    await deleteCloudinaryImage(photoUrlLocal);
                } catch {
                    // segue com o replace
                }
            }
            const url = await uploadImage(file, { folder: 'agendaflow/profile' });
            setPhotoUrlLocal(url);
        } catch {
            setUploadError(ServicesMessages.uploadError);
            showToast({ title: ServicesMessages.uploadError, message: '', variant: 'error' });
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = async () => {
        if (photoUrlLocal && isCloudinaryUrl(photoUrlLocal)) {
            try {
                await deleteCloudinaryImage(photoUrlLocal);
            } catch {
                // segue com a limpeza
            }
        }
        setPhotoUrlLocal('');
        setUploadError(null);
    };

    const handleSaveClick = () => {
        setSaveConfirmOpen(true);
    };

    const handleConfirmSave = () => {
        patchMutation.mutate({ photoUrl: photoUrlLocal.trim() || undefined });
    };

    if (!open) return null;

    const previewUrl = photoUrlLocal ? getOptimizedImageUrl(photoUrlLocal, { width: 400 }) : null;

    return (
        <>
            <div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="photo-modal-title"
                onClick={onClose}
            >
                <div
                    className="bg-card flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-xl border p-6 shadow-lg"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between">
                        <h2
                            id="photo-modal-title"
                            className="text-foreground text-lg font-semibold"
                        >
                            Alterar foto de perfil
                        </h2>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            aria-label="Fechar"
                        >
                            ×
                        </Button>
                    </div>

                    <input
                        ref={inputRef}
                        type="file"
                        accept={ACCEPTED_TYPES.join(',')}
                        className="hidden"
                        onChange={handleFileChange}
                    />

                    <div className="flex flex-col items-center gap-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            disabled={uploading}
                            className="group border-primary/20 bg-muted/30 hover:border-primary/40 hover:bg-muted/50 relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors disabled:opacity-50"
                        >
                            {uploading ? (
                                <Loader2 className="text-muted-foreground h-10 w-10 animate-spin" />
                            ) : previewUrl ? (
                                <>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={previewUrl}
                                        alt="Foto de perfil"
                                        className="h-full w-full object-cover"
                                    />
                                    <span
                                        className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
                                        onClick={e => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            onClick={e => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                void handleRemove();
                                            }}
                                            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                                            aria-label="Remover foto"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </span>
                                </>
                            ) : (
                                <ImagePlus className="text-muted-foreground h-12 w-12" />
                            )}
                        </button>
                        {!previewUrl && !uploading && (
                            <p className="text-muted-foreground text-sm">
                                Clique para escolher a foto
                            </p>
                        )}
                        {uploadError && (
                            <p className="text-destructive text-sm" role="alert">
                                {uploadError}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSaveClick}
                            disabled={patchMutation.isPending}
                        >
                            {patchMutation.isPending ? 'Salvando…' : 'Salvar'}
                        </Button>
                    </div>
                </div>
            </div>

            <ConfirmationDialog
                open={saveConfirmOpen}
                onOpenChange={setSaveConfirmOpen}
                title="Salvar nova foto?"
                description="A nova foto de perfil será salva."
                confirmLabel="Salvar"
                cancelLabel="Cancelar"
                onConfirm={handleConfirmSave}
            />
        </>
    );
}
