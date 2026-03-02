/**
 * Página principal do Presencia com lista de conversas e chat.
 *
 * @module PresenciaPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { PresenciaContent } from './_components/PresenciaContent';

export const metadata: Metadata = {
    title: 'Presencia - AgendaFlow',
    description: 'Conversas e atendimento do assistente Presencia',
};

export default function PresenciaPage() {
    return <PresenciaContent />;
}
