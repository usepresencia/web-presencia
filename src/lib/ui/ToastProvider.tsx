/**
 * Provedor que monta o Toaster e registra a função show no registry.
 *
 * @module ToastProvider
 * @author agendaflow.com.br
 */

'use client';

import Toaster, { type ToasterProps, type ToasterRef } from '@/lib/ui/toast';
import { setToastDismiss, setToastShow } from '@/lib/ui/toast-registry';
import { useEffect, useRef } from 'react';
import { toast as sonnerToast } from 'sonner';

export function ToastProvider() {
    const toasterRef = useRef<ToasterRef>(null);

    useEffect(() => {
        setToastShow((props: ToasterProps) => toasterRef.current?.show(props));
        setToastDismiss(() => {
            sonnerToast.dismiss();
        });
        return () => {
            setToastShow(null);
            setToastDismiss(null);
        };
    }, []);

    return <Toaster ref={toasterRef} defaultPosition="bottom-right" />;
}
