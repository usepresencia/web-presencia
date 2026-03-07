/**
 * Preview de imagem com botões de trocar e remover.
 *
 * @module ImagePreview
 * @author agendaflow.com.br
 */
'use client';

import { ImagePlus, Loader2, X } from 'lucide-react';

interface ImagePreviewProps {
    previewUrl: string;
    disabled: boolean;
    uploading: boolean;
    onRemove: () => void;
    onReplace: () => void;
}

export function ImagePreview({
    previewUrl,
    disabled,
    uploading,
    onRemove,
    onReplace,
}: ImagePreviewProps) {
    return (
        <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={previewUrl}
                alt="Preview"
                className="border-primary/15 h-40 w-auto max-w-full rounded-lg border object-cover"
            />
            {!disabled && (
                <button
                    type="button"
                    onClick={onRemove}
                    disabled={uploading}
                    className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 disabled:opacity-50"
                    title="Remover imagem (exclui da nuvem)"
                    aria-label="Remover imagem"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
            {!disabled && (
                <div className="mt-2 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onReplace}
                        disabled={uploading}
                        className="border-primary/15 bg-card text-foreground hover:bg-muted flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        {uploading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Enviando...
                            </>
                        ) : (
                            <>
                                <ImagePlus className="h-4 w-4" />
                                Trocar imagem
                            </>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onRemove}
                        disabled={uploading}
                        className="border-primary/15 bg-card text-foreground hover:bg-destructive/10 hover:text-destructive flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        <X className="h-4 w-4" />
                        Remover imagem
                    </button>
                </div>
            )}
        </div>
    );
}
