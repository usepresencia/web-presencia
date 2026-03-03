/**
 * Componente de upload de imagens com suporte a Cloudinary, arrastar-e-soltar e colar URL.
 *
 * @module ImageUpload
 * @author agendaflow.com.br
 */
'use client';

import { getOptimizedImageUrl } from '../_utils/cloudinary';
import { useImageUpload } from '../_hooks/useImageUpload';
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
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                    {label}
                </label>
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
                            className="text-sm text-muted-foreground underline hover:text-foreground"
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
                                className="min-w-0 flex-1 rounded-lg border border-primary/15 bg-card px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                            />
                            <button
                                type="button"
                                onClick={handlePasteUrl}
                                className="rounded-lg border border-primary/15 bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                            >
                                Usar
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowUrlInput(false);
                                    setUrlInputValue('');
                                }}
                                className="rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <p className="text-sm text-destructive" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
