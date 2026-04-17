/**
 * Utilitários para filtragem e busca de tenants
 *
 * @module tenant-filter
 * @author agendaflow.com.br
 */

import type { Tenant } from './auth.types';
import { getTenantLabel } from './auth.utils';

/**
 * Filtra array de tenants por termo de busca
 * Compara case-insensitively contra o label do tenant
 */
export function filterTenantsBySearchTerm(tenants: Tenant[], searchTerm: string): Tenant[] {
    if (!searchTerm) return tenants;
    const normalized = searchTerm.toLowerCase();
    return tenants.filter(t => getTenantLabel(t).toLowerCase().includes(normalized));
}
