import {
    hasEnterprisePlan,
    isKontalOnlyUser,
    isKontalTenant,
    isOuvidoriaTenant,
} from '@/lib/auth/auth.utils';
import { getSession } from '@/lib/auth/session';
import { KontalAccessDialog } from '@/lib/ui/kontal-access-dialog';
import { redirect } from 'next/navigation';
import { ProtectedShell } from './_components/ProtectedShell';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const session = await getSession();
    if (!session) redirect('/login');
    if (isKontalOnlyUser(session.user, session.tenants)) return <KontalAccessDialog required />;

    // Tenant ouvidoria nunca opera dentro do web-presencia, nem selecionado por um
    // internal admin: manda pro app da ouvidoria em vez de renderizar o dashboard.
    if (isOuvidoriaTenant(session.tenants, session.currentTenantId)) {
        redirect('/api/ouvidoria-redirect');
    }

    // Plano Enterprise só usa o admin de formulários: nunca vê o dashboard do web-presencia.
    if (hasEnterprisePlan(session.user, session.tenants)) {
        redirect('/api/enterprise-redirect');
    }

    // Tenant Kontal também não opera no web-presencia: o produto dele é o Kontal.
    if (isKontalTenant(session.tenants, session.currentTenantId)) {
        return <KontalAccessDialog required />;
    }

    return <ProtectedShell>{children}</ProtectedShell>;
}
