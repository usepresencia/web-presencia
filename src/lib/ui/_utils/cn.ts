/**
 * Merge condicional de classes Tailwind CSS.
 *
 * @module cn
 * @author agendaflow.com.br
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
