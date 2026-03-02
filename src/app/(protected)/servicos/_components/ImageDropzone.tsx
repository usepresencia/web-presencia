/**
 * Área de arrastar-e-soltar para upload de imagens.
 *
 * @module ImageDropzone
 * @author agendaflow.com.br
 */
'use client';

import { ImagePlus, Loader2 } from 'lucide-react';

interface ImageDropzoneProps {
    disabled: boolean;
    uploading: boolean;
    accept: string;
    inputRef: React.RefObject<HTMLInputElement | null>;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onDrop: (file: File) => void;
}

export function ImageDropzone({
    disabled,
    uploading,
    accept,
    inputRef,
    onFileChange,
    onDrop,
}: ImageDropzoneProps) {
    return (
        <div
            onClick={() => !disabled && !uploading && inputRef.current?.click()}
            onDragOver={e => {
                e.preventDefault();
                if (disabled || uploading) return;
                e.currentTarget.classList.add('ring-2', 'ring-accent/50');
            }}
            onDragLeave={e => {
                e.preventDefault();
                e.currentTarget.classList.remove('ring-2', 'ring-accent/50');
            }}
            onDrop={e => {
                e.preventDefault();
                e.currentTarget.classList.remove('ring-2', 'ring-accent/50');
                const file = e.dataTransfer.files?.[0];
                if (file) onDrop(file);
            }}
            className={`border-primary/15 bg-card/50 flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
                disabled || uploading
                    ? 'cursor-not-allowed opacity-60'
                    : 'hover:border-accent/30 hover:bg-card'
            }`}
        >
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={onFileChange}
                className="hidden"
                disabled={disabled}
            />
            {uploading ? (
                <>
                    <Loader2 className="text-muted-foreground mb-2 h-10 w-10 animate-spin" />
                    <p className="text-muted-foreground text-sm">Enviando...</p>
                </>
            ) : (
                <>
                    <ImagePlus className="text-muted-foreground mb-2 h-10 w-10" />
                    <p className="text-muted-foreground text-center text-sm">
                        Arraste uma imagem ou clique para escolher
                    </p>
                </>
            )}
        </div>
    );
}
