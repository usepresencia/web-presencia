import type { Metadata } from 'next';
import { MinhaSecretariaContent } from './_components/MinhaSecretariaContent';

export const metadata: Metadata = {
    title: 'Minha Secretária',
};

export default function MinhaSicretariaPage() {
    return <MinhaSecretariaContent />;
}
