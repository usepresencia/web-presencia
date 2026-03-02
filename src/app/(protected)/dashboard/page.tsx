/**
 * Página principal do dashboard com painel de controle do sistema.
 *
 * @module DashboardPage
 * @author agendaflow.com.br
 */
import { Metadata } from 'next';
import { DashboardContent } from './_components/DashboardContent';

export const metadata: Metadata = {
    title: 'Dashboard - AgendaFlow',
    description: 'Painel de controle do sistema',
};

export default function DashboardPage() {
    return <DashboardContent />;
}
