/** Redireciona para /configuracoes com a seção Calendar selecionada. */
import { redirect } from 'next/navigation';

export default function CalendarioPage() {
    redirect('/configuracoes?section=calendar');
}
