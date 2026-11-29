import { isKontalOnlyUser, isKontalTenant, isOuvidoriaTenant } from '@/lib/auth/auth.utils';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { ProtectedShell } from './_components/ProtectedShell';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session) redirect('/login');
    if (isKontalOnlyUser(session.user, session.tenants)) redirect('/api/kontal-redirect');

    // Tenant ouvidoria nunca opera dentro do web-presencia, nem selecionado por um
    // internal admin: manda pro app da ouvidoria em vez de renderizar o dashboard.
    if (isOuvidoriaTenant(session.tenants, session.currentTenantId)) {
        redirect('/api/ouvidoria-redirect');
    }

    // Tenant Kontal também não opera no web-presencia: o produto dele é o Kontal.
    if (isKontalTenant(session.tenants, session.currentTenantId)) {
        redirect('/api/kontal-redirect');
    }

    return <ProtectedShell>{children}</ProtectedShell>;
}
