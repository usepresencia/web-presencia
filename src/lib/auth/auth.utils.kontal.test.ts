import { describe, expect, it } from 'vitest';
import type { Tenant, User } from './auth.types';
import { hasKontalPlan, isKontalOnlyUser, isKontalTenant } from './auth.utils';

const tenant = (id: string, plan: Tenant['plan']): Tenant =>
    ({
        tenantId: id,
        tenantName: id,
        tenantSlug: id,
        role: 'ADMIN',
        isActive: true,
        plan,
    }) as Tenant;
const customer = { isPlatformUser: false } as User;
const staff = { isPlatformUser: true, platformRole: 'INTERNAL_ADMIN' } as User;

describe('hasKontalPlan', () => {
    it('é verdadeiro para quem tem tenant com plano kontal', () => {
        expect(hasKontalPlan(customer, [tenant('t1', 'pro'), tenant('t2', 'kontal')])).toBe(true);
    });

    it('é falso sem tenant kontal e sem tenants', () => {
        expect(hasKontalPlan(customer, [tenant('t1', 'pro')])).toBe(false);
        expect(hasKontalPlan(customer, undefined)).toBe(false);
    });

    it('nunca redireciona a equipe da plataforma, que recebe todos os tenants', () => {
        expect(hasKontalPlan(staff, [tenant('t2', 'kontal')])).toBe(false);
    });
});

describe('isKontalTenant', () => {
    it('vale só para o tenant ativo com plano kontal, inclusive para a equipe', () => {
        const tenants = [tenant('t1', 'pro'), tenant('t2', 'kontal')];
        expect(isKontalTenant(tenants, 't2')).toBe(true);
        expect(isKontalTenant(tenants, 't1')).toBe(false);
        expect(isKontalTenant(tenants, null)).toBe(false);
        expect(isKontalTenant(undefined, 't2')).toBe(false);
    });
});

describe('isKontalOnlyUser', () => {
    it('quem tem acesso ao Kontal e nenhum tenant no Presencia só tem o Kontal', () => {
        expect(isKontalOnlyUser({ ...customer, hasKontalAccess: true }, [])).toBe(true);
    });

    it('com tenant no Presencia, ou sem acesso ao Kontal, não', () => {
        expect(
            isKontalOnlyUser({ ...customer, hasKontalAccess: true }, [tenant('t1', 'pro')]),
        ).toBe(false);
        expect(isKontalOnlyUser(customer, [])).toBe(false);
    });

    it('a cobrança interna continua indo ao Kontal', () => {
        expect(
            isKontalOnlyUser({ ...customer, platformRole: 'INTERNAL_BILLING' } as User, []),
        ).toBe(true);
    });
});
