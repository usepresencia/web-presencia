/**
 * Hook de lógica de upload de imagens com suporte a Cloudinary, validação e defer.
 *
 * @module useImageUpload
 * @author agendaflow.com.br
 */
'use client';

import { Services as ServicesMessages } from '@/lib/errors/messages';
import { useEffect, useRef, useState } from 'react';
import { uploadImage, validateImageFile } from '../_utils/cloudinary';

export interface UseImageUploadOptions {
    value: string;
    onChange: (url: string) => void;
    folder?: string;
    disabled?: boolean;
    onBeforeRemove?: (url: string) => void | Promise<void>;
    deferUpload?: boolean;
    pendingFile?: File | null;
    onPendingFileChange?: (file: File | null) => void;
}

export function useImageUpload({
    value,
    onChange,
    folder,
    disabled = false,
    onBeforeRemove,
    deferUpload = false,
    pendingFile = null,
    onPendingFileChange,
}: UseImageUploadOptions) {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [urlInputValue, setUrlInputValue] = useState(value);
    const inputRef = useRef<HTMLInputElement>(null);
    const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!pendingFile) {
            if (pendingPreviewUrl) {
                URL.revokeObjectURL(pendingPreviewUrl);
                setPendingPreviewUrl(null);
            }
            return;
        }
        const url = URL.createObjectURL(pendingFile);
        setPendingPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingFile]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || disabled) return;
        e.target.value = '';

        if (deferUpload) {
            setError(null);
            const validationError = validateImageFile(file);
            if (validationError) {
                setError(validationError);
                return;
            }
            onPendingFileChange?.(file);
            return;
        }

        setError(null);
        setUploading(true);
        try {
            if (value && onBeforeRemove) {
                try {
                    await onBeforeRemove(value);
                } catch {
                    // Falha ao remover imagem anterior; segue com o replace
                }
            }
            const url = await uploadImage(file, folder ? { folder } : undefined);
            onChange(url);
        } catch {
            setError(ServicesMessages.uploadError);
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = async () => {
        if (deferUpload) {
            onPendingFileChange?.(null);
            if (value) onChange('');
        } else {
            if (value && onBeforeRemove) {
                try {
                    await onBeforeRemove(value);
                } catch {
                    // Falha ao remover imagem; segue com a limpeza do valor
                }
            }
            onChange('');
        }
        setError(null);
        setUrlInputValue('');
        setShowUrlInput(false);
    };

    const handlePasteUrl = () => {
        const trimmed = urlInputValue.trim();
        if (trimmed) onChange(trimmed);
        setShowUrlInput(false);
    };

    const handleDrop = (file: File) => {
        if (disabled || uploading) return;

        if (deferUpload) {
            setError(null);
            const validationError = validateImageFile(file);
            if (validationError) {
                setError(validationError);
                return;
            }
            onPendingFileChange?.(file);
            return;
        }

        if (!validateImageFile(file)) {
            setUploading(true);
            uploadImage(file, folder ? { folder } : undefined)
                .then(url => {
                    onChange(url);
                    setError(null);
                })
                .catch(() => {
                    setError(ServicesMessages.uploadError);
                })
                .finally(() => setUploading(false));
        }
    };

    return {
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
    };
}
