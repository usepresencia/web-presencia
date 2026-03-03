/** Redireciona para /configuracoes com a seção WhatsApp selecionada. */
import { redirect } from 'next/navigation';

export default function WhatsAppPage() {
    redirect('/configuracoes?section=whatsapp');
}
