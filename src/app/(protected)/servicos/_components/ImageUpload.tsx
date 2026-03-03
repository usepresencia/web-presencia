/**
 * Componente de upload de imagens com suporte a Cloudinary, arrastar-e-soltar e colar URL.
 *
 * @module ImageUpload
 * @author agendaflow.com.br
 */
'use client';

import { useImageUpload } from '../_hooks/useImageUpload';
import { getOptimizedImageUrl } from '../_utils/cloudinary';
import { ImageDropzone } from './ImageDropzone';
import { ImagePreview } from './ImagePreview';

export interface ImageUploadProps {
    value: string;
    onChange: (url: string) => void;
    label?: string;
    folder?: string;
    disabled?: boolean;
    accept?: string;
    showUrlFallback?: boolean;
    onBeforeRemove?: (url: string) => void | Promise<void>;
    deferUpload?: boolean;
    pendingFile?: File | null;
    onPendingFileChange?: (file: File | null) => void;
}

const defaultAccept = 'image/jpeg,image/png,image/webp';

export function ImageUpload({
    value,
    onChange,
    label = 'Imagem',
    folder,
    disabled = false,
    accept = defaultAccept,
    showUrlFallback = true,
    onBeforeRemove,
    deferUpload = false,
    pendingFile = null,
    onPendingFileChange,
}: ImageUploadProps) {
    const {
        uploading,
        error,
        showUrlInput,
        setShowUrlInput,
        urlInputValue,
        setUrlInputValue,
        inputRef,
        pendingPreviewUrl,
        handleFileChange,
        handleRemove,
        handlePasteUrl,
        handleDrop,
    } = useImageUpload({
        value,
        onChange,
        folder,
        disabled,
        onBeforeRemove,
        deferUpload,
        pendingFile,
        onPendingFileChange,
    });

    const previewUrl =
        pendingPreviewUrl ?? (value ? getOptimizedImageUrl(value, { width: 400 }) : null);

    return (
        <div className="space-y-2">
            {label && (
                <label className="text-foreground mb-1.5 block text-sm font-medium">{label}</label>
            )}

            {previewUrl ? (
                <ImagePreview
                    previewUrl={previewUrl}
                    disabled={disabled}
                    uploading={uploading}
                    onRemove={handleRemove}
                    onReplace={() => inputRef.current?.click()}
                />
            ) : (
                <ImageDropzone
                    disabled={disabled}
                    uploading={uploading}
                    accept={accept}
                    inputRef={inputRef}
                    onFileChange={handleFileChange}
                    onDrop={handleDrop}
                />
            )}

            {showUrlFallback && !value && !uploading && (
                <div className="mt-2">
                    {!showUrlInput ? (
                        <button
                            type="button"
                            onClick={() => {
                                setUrlInputValue(value);
                                setShowUrlInput(true);
                            }}
                            className="text-muted-foreground hover:text-foreground text-sm underline"
                        >
                            ou colar URL
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <input
                                type="url"
                                value={urlInputValue}
                                onChange={e => setUrlInputValue(e.target.value)}
                                placeholder="https://..."
                                className="border-primary/15 bg-card text-foreground placeholder-muted-foreground focus:border-accent focus:ring-accent/20 min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={handlePasteUrl}
                                className="border-primary/15 bg-card text-foreground hover:bg-muted rounded-lg border px-3 py-2 text-sm font-medium"
                            >
                                Usar
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowUrlInput(false);
                                    setUrlInputValue('');
                                }}
                                className="text-muted-foreground hover:text-foreground rounded-lg px-2 text-sm"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <p className="text-destructive text-sm" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
