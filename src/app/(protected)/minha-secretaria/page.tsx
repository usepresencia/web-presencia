import type { Metadata } from 'next';
import { MinhaSicretariaContent } from './_components/MinhaSicretariaContent';

export const metadata: Metadata = {
    title: 'Minha Secretária',
};

export default function MinhaSicretariaPage() {
    return <MinhaSicretariaContent />;
}
