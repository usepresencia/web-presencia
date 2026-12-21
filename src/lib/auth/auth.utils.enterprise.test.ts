import { describe, expect, it } from 'vitest';
import type { Tenant, User } from './auth.types';
import { hasEnterprisePlan } from './auth.utils';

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

describe('hasEnterprisePlan', () => {
    it('é verdadeiro para quem tem tenant com plano enterprise', () => {
        expect(hasEnterprisePlan(customer, [tenant('t1', 'pro'), tenant('t2', 'enterprise')])).toBe(
            true,
        );
    });

    it('é falso sem tenant enterprise, sem tenants e sem usuário', () => {
        expect(hasEnterprisePlan(customer, [tenant('t1', 'pro'), tenant('t2', 'kontal')])).toBe(
            false,
        );
        expect(hasEnterprisePlan(customer, [])).toBe(false);
        expect(hasEnterprisePlan(customer, undefined)).toBe(false);
        expect(hasEnterprisePlan(null, [tenant('t1', 'enterprise')])).toBe(true);
    });

    it('nunca redireciona a equipe da plataforma, que recebe todos os tenants', () => {
        expect(hasEnterprisePlan(staff, [tenant('t2', 'enterprise')])).toBe(false);
    });
});
