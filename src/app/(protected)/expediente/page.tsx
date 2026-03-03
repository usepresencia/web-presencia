/**
 * Página de configuração do expediente (horários de atendimento por dia da semana).
 *
 * @module ExpedientePage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { ExpedienteContent } from './_components/ExpedienteContent';

export const metadata: Metadata = {
    title: 'Expediente - AgendaFlow',
    description: 'Configure os horários em que você atende',
};

export default function ExpedientePage() {
    return <ExpedienteContent />;
}
