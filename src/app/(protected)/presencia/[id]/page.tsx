/**
 * Página de conversa individual do Presencia por ID.
 *
 * @module PresenciaConversationPage
 * @author agendaflow.com.br
 */
import { PresenciaContent } from '../_components/PresenciaContent';

interface PresenciaConversationPageProps {
    params: Promise<{ id: string }>;
}

export default async function PresenciaConversationPage({
    params,
}: PresenciaConversationPageProps) {
    const { id } = await params;
    return <PresenciaContent conversationId={id} />;
}
