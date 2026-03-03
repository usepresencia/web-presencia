/**
 * Página do painel Presencia para configurar a personalidade do assistente.
 *
 * @module PainelPresenciaPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { PainelPresenciaContent } from './_components/PainelPresenciaContent';

export const metadata: Metadata = {
    title: 'Painel Presencia - AgendaFlow',
    description: 'Configure a personalidade do assistente Presencia',
};

export default function PainelPresenciaPage() {
    return <PainelPresenciaContent />;
}
