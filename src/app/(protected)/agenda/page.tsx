/**
 * Página principal da agenda com visualização dos agendamentos do dia.
 *
 * @module AgendaPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { AgendaContent } from './_components/AgendaContent';

export const metadata: Metadata = {
    title: 'Agenda - AgendaFlow',
    description: 'Agendamentos do dia',
};

export default function AgendaPage() {
    return <AgendaContent />;
}
