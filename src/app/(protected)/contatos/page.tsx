/**
 * Página principal de contatos para gerenciamento de relacionamentos com clientes.
 *
 * @module ContatosPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { ContatosContent } from './_components/ContatosContent';

export const metadata: Metadata = {
    title: 'Contatos - Presencia',
    description: 'Gerencie seus relacionamentos com clientes',
};

export default function ContatosPage() {
    return <ContatosContent />;
}
