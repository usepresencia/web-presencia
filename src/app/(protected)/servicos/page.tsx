/**
 * Página de gerenciamento de serviços e ofertas disponíveis.
 *
 * @module ServicosPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { ServicosContent } from './_components/ServicosContent';

export const metadata: Metadata = {
    title: 'Serviços - AgendaFlow',
    description: 'Gerencie serviços e ofertas disponíveis',
};

export default function ServicosPage() {
    return <ServicosContent />;
}
