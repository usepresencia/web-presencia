import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { ProtectedShell } from './_components/ProtectedShell';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session) redirect('/login');

    return <ProtectedShell>{children}</ProtectedShell>;
}
