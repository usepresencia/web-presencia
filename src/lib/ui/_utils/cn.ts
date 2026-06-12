/**
 * Merge condicional de classes Tailwind CSS.
 *
 * @module cn
 * @author presencia.com.br
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
