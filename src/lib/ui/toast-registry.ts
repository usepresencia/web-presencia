/**
 * Registry para expor a função show do Toaster globalmente (handler, hooks, etc.).
 *
 * @module toast-registry
 * @author agendaflow.com.br
 */

import type { ToasterRef } from './toast';

let toastShow: ToasterRef['show'] | null = null;
let toastDismiss: (() => void) | null = null;

export function setToastShow(fn: ToasterRef['show'] | null): void {
    toastShow = fn;
}

export function getToastShow(): ToasterRef['show'] | null {
    return toastShow;
}

export function setToastDismiss(fn: (() => void) | null): void {
    toastDismiss = fn;
}

export function getToastDismiss(): (() => void) | null {
    return toastDismiss;
}
