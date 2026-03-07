/**
 * Página inicial que redireciona o usuário para a tela de login.
 *
 * @module Home
 * @author agendaflow.com.br
 */
import { redirect } from 'next/navigation';

export default function Home() {
    redirect('/login');
}
