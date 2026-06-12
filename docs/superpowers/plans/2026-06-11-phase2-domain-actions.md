# Domain Actions — Phase 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate contacts, appointments, services, and stats domains from the browser-side `src/lib/api-client/` singleton to the server-side `src/api/` + `src/actions/` Zero Trust architecture established in Phase 1.

**Architecture:** For each domain, create the HTTP layer (`src/api/<domain>.ts`) with typed functions that take explicit headers, then create the Server Action layer (`src/actions/<domain>.ts`) that reads the session from the httpOnly cookie, validates input with Zod, and delegates to `src/api/`. Finally migrate all hooks and components that currently call `src/lib/api-client/` to call the Server Actions instead.

**Tech Stack:** Next.js 15 App Router, Server Actions (`"use server"`), `@tanstack/react-query` for hooks, Zod v4 (`zod/v4`) for input validation, TypeScript.

> **No test runner configured.** Every task verifies with `npx tsc --noEmit` — TypeScript catches import errors, missing types, and contract mismatches between layers.

---

## File Map

### Created

| File                          | Responsibility                                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/actions/_client.ts`      | `buildHeaders(session)` — assembles `Authorization` + `x-tenant-id` headers                                    |
| `src/api/contacts.ts`         | HTTP layer for `/professional/me/contacts`                                                                     |
| `src/api/appointments.ts`     | HTTP layer for `/professional/me/appointments`, `/slots`, `/pending-client-reviews`                            |
| `src/api/services.ts`         | HTTP layer for `/professional/me/services`                                                                     |
| `src/api/stats.ts`            | HTTP layer for `/professional/me/stats`                                                                        |
| `src/actions/contacts.ts`     | Server Actions: list, create, patch, delete contacts                                                           |
| `src/actions/appointments.ts` | Server Actions: list, upcoming, recent, by-id, stats, slots, create, cancel, finalize, signal, pending reviews |
| `src/actions/services.ts`     | Server Actions: list, create, update, delete services                                                          |
| `src/actions/stats.ts`        | Server Action: get stats with automation activity                                                              |

### Modified

| File                                                                      | Change                                                                |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/app/(protected)/contatos/_hooks/useProfessionalContacts.ts`          | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/contatos/_components/ContactFormModal.tsx`           | Update type imports to `@/api/contacts`                               |
| `src/app/(protected)/contatos/_components/ContatosContent.tsx`            | Update type imports to `@/api/contacts`                               |
| `src/app/(protected)/contatos/_components/ContactCard.tsx`                | Update type imports to `@/api/contacts`                               |
| `src/app/(protected)/contatos/_components/ContatosFilters.tsx`            | Update type imports to `@/api/contacts`                               |
| `src/app/(protected)/contatos/_utils/constants.ts`                        | Update type imports to `@/api/contacts`                               |
| `src/app/(protected)/contatos/_utils/available-slots.ts`                  | Update type imports to `@/api/appointments`                           |
| `src/app/(protected)/contatos/_components/NewAppointmentModal.tsx`        | Replace api-client calls + update type imports                        |
| `src/app/(protected)/agenda/_hooks/useAgendaDay.ts`                       | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/agenda/_components/AppointmentDetailModal.tsx`       | Replace api-client calls + update type imports                        |
| `src/app/(protected)/agenda/_components/AppointmentCard.tsx`              | Update type imports to `@/api/appointments`                           |
| `src/app/(protected)/dashboard/_hooks/useUpcomingAppointments.ts`         | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/dashboard/_hooks/useRecentAppointments.ts`           | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/dashboard/_hooks/useProfessionalAppointmentStats.ts` | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/dashboard/_hooks/useAutomationActivity.ts`           | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/dashboard/_components/UpcomingAppointments.tsx`      | Update type imports to `@/api/appointments`                           |
| `src/app/(protected)/dashboard/_components/RecentAppointments.tsx`        | Update type imports to `@/api/appointments`                           |
| `src/app/(protected)/servicos/_hooks/useServices.ts`                      | Replace api-client calls with Server Actions                          |
| `src/app/(protected)/servicos/_components/ServicosContent.tsx`            | Replace api-client calls + update type imports                        |
| `src/app/(protected)/servicos/_components/ServiceFormModal.tsx`           | Update type imports to `@/api/services`                               |
| `src/app/(protected)/servicos/_components/ServiceCard.tsx`                | Update type imports to `@/api/services`                               |
| `src/app/(protected)/servicos/_components/ServicesGrid.tsx`               | Update type imports to `@/api/services`                               |
| 19 files with `*-[Xpx]` classes                                           | Replace pixel arbitrary values with Tailwind v4 named scale utilities |

---

## Task 1: `src/actions/_client.ts` — buildHeaders helper

**Files:**

- Create: `src/actions/_client.ts`

- [ ] **Step 1: Create `src/actions/_client.ts`**

```typescript
// src/actions/_client.ts
import type { Session } from '@/lib/auth/auth.types';

/** Builds Authorization and x-tenant-id headers from the server session. */
export function buildHeaders(session: Session): Record<string, string> {
    return {
        Authorization: `Bearer ${session.token}`,
        'x-tenant-id': session.currentTenantId,
        'Content-Type': 'application/json',
    };
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/actions/_client.ts
git commit -m "feat(actions): adiciona helper buildHeaders para composição de headers autenticados"
```

---

## Task 2: `src/api/contacts.ts` — HTTP layer for contacts

**Files:**

- Create: `src/api/contacts.ts`

- [ ] **Step 1: Create `src/api/contacts.ts`**

```typescript
// src/api/contacts.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export type ProfessionalContactStage = 'new' | 'engaged' | 'customer' | 'loyal' | 'inactive';

export interface ProfessionalContactDTO {
    id: string;
    name: string | null;
    email: string | null;
    phoneE164: string | null;
    avatarUrl: string | null;
    source: string;
    stage: string;
    tags: string[];
    isBlocked: boolean;
    lastMessageAt: string | null;
    conversationId: string | null;
    lastMessagePreview: string | null;
}

export interface ProfessionalContactsListParams {
    search?: string;
    stage?: ProfessionalContactStage;
    tag?: string;
    limit?: number;
    cursor?: string;
}

export interface CreateContactDto {
    name?: string;
    email?: string;
    phoneE164?: string;
    tags?: string[];
    stage?: ProfessionalContactStage;
}

export interface ProfessionalContactPatchBody {
    stage?: ProfessionalContactStage;
    tags?: string[];
    isBlocked?: boolean;
    name?: string;
    email?: string;
}

interface ContactsListResponse {
    items: ProfessionalContactDTO[];
    nextCursor?: string | null;
}

export async function listContacts(
    params: ProfessionalContactsListParams,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO[]> {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.stage) searchParams.set('stage', params.stage);
    if (params.tag) searchParams.set('tag', params.tag);
    if (params.limit != null) searchParams.set('limit', String(params.limit));
    if (params.cursor) searchParams.set('cursor', params.cursor);
    const query = searchParams.toString();
    const path = query ? `/professional/me/contacts?${query}` : '/professional/me/contacts';
    const data = await apiGet<ProfessionalContactDTO[] | ContactsListResponse>(path, headers);
    if (Array.isArray(data)) return data;
    return data.items ?? [];
}

export async function createContact(
    body: CreateContactDto,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO> {
    return apiPost<ProfessionalContactDTO>('/professional/me/contacts', body, headers);
}

export async function patchContact(
    id: string,
    body: ProfessionalContactPatchBody,
    headers: Record<string, string>,
): Promise<ProfessionalContactDTO> {
    return apiPatch<ProfessionalContactDTO>(`/professional/me/contacts/${id}`, body, headers);
}

export async function deleteContact(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/contacts/${id}`, headers);
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/api/contacts.ts
git commit -m "feat(api): adiciona HTTP layer para contatos (/professional/me/contacts)"
```

---

## Task 3: `src/api/appointments.ts` — HTTP layer for appointments

**Files:**

- Create: `src/api/appointments.ts`

- [ ] **Step 1: Create `src/api/appointments.ts`**

```typescript
// src/api/appointments.ts
import { apiGet, apiPost } from './_client';

export type AppointmentStatus = 'pending' | 'confirmed' | 'finalized' | 'cancelled';

export type ProfessionalSignalType =
    | 'on_time'
    | 'late'
    | 'no_show_unreported'
    | 'easy_client'
    | 'difficult_client'
    | 'great_client';

export interface ProfessionalAppointmentDTO {
    id: string;
    dateTime: string;
    status: AppointmentStatus;
    notes?: string | null;
    professionalProfileId?: string;
    serviceId?: string | null;
    serviceName?: string | null;
    clientName?: string | null;
    contactName?: string | null;
    contactStage?: string | null;
    contactAvatarUrl?: string | null;
    cancellationReason?: string | null;
    addressSnapshot?: string | null;
    price?: number | null;
    priceCents?: number | null;
    durationMinutes?: number | null;
}

export interface ProfessionalAppointmentsParams {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
}

export interface CreateAppointmentBody {
    contactId: string;
    serviceId: string;
    dateTime: string;
    notes?: string;
    price?: number;
    addressSnapshot?: string;
}

export interface CreateAppointmentResponse {
    id: string;
}

export interface SubmitSignalBody {
    signals?: ProfessionalSignalType[];
}

export interface PendingClientReviewDTO {
    appointmentId: string;
    serviceName: string | null;
    date: string;
    clientName: string | null;
}

export interface ProfessionalAppointmentStatsDTO {
    pending: number;
    confirmed: number;
    finalized: number;
    cancelled: number;
    remainingHours?: number;
    estimatedRevenueCents?: number;
}

export interface AvailableSlotsResponse {
    standardStarts: string[];
    quickFitStarts: string[];
}

function toLocalDateOnly(isoOrDate: string): string {
    const d = new Date(isoOrDate);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export async function listAppointments(
    params: ProfessionalAppointmentsParams,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.set('status', params.status);
    if (params.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) searchParams.set('dateTo', params.dateTo);
    const query = searchParams.toString();
    const path = query ? `/professional/me/appointments?${query}` : '/professional/me/appointments';
    return apiGet<ProfessionalAppointmentDTO[]>(path, headers);
}

export async function getUpcomingAppointments(
    limit: number,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    return apiGet<ProfessionalAppointmentDTO[]>(
        `/professional/me/appointments/upcoming?limit=${limit}`,
        headers,
    );
}

export async function getRecentAppointments(
    limit: number,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO[]> {
    return apiGet<ProfessionalAppointmentDTO[]>(
        `/professional/me/appointments/recent?limit=${limit}`,
        headers,
    );
}

export async function getAppointmentById(
    id: string,
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentDTO> {
    return apiGet<ProfessionalAppointmentDTO>(`/professional/me/appointments/${id}`, headers);
}

export async function cancelAppointment(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/cancel`, {}, headers);
}

export async function finalizeAppointment(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/finalize`, {}, headers);
}

export async function createAppointment(
    body: CreateAppointmentBody,
    headers: Record<string, string>,
): Promise<CreateAppointmentResponse> {
    return apiPost<CreateAppointmentResponse>('/professional/me/appointments', body, headers);
}

export async function getAppointmentStats(
    params: { dateFrom?: string; dateTo?: string },
    headers: Record<string, string>,
): Promise<ProfessionalAppointmentStatsDTO> {
    const searchParams = new URLSearchParams();
    if (params.dateFrom) searchParams.set('dateFrom', toLocalDateOnly(params.dateFrom));
    if (params.dateTo) searchParams.set('dateTo', toLocalDateOnly(params.dateTo));
    const query = searchParams.toString();
    const path = query
        ? `/professional/me/appointments/stats?${query}`
        : '/professional/me/appointments/stats';
    return apiGet<ProfessionalAppointmentStatsDTO>(path, headers);
}

export async function getPendingClientReviews(
    headers: Record<string, string>,
): Promise<PendingClientReviewDTO[]> {
    return apiGet<PendingClientReviewDTO[]>('/professional/me/pending-client-reviews', headers);
}

export async function sendAppointmentSignal(
    id: string,
    body: SubmitSignalBody,
    headers: Record<string, string>,
): Promise<void> {
    await apiPost<void>(`/professional/me/appointments/${id}/signal`, body, headers);
}

export async function getSlots(
    date: string,
    serviceId: string | undefined,
    headers: Record<string, string>,
): Promise<AvailableSlotsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.set('date', date);
    if (serviceId) searchParams.set('serviceId', serviceId);
    return apiGet<AvailableSlotsResponse>(
        `/professional/me/slots?${searchParams.toString()}`,
        headers,
    );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/api/appointments.ts
git commit -m "feat(api): adiciona HTTP layer para agendamentos, slots e avaliações pendentes"
```

---

## Task 4: `src/api/services.ts` + `src/api/stats.ts` — HTTP layer for services and stats

**Files:**

- Create: `src/api/services.ts`
- Create: `src/api/stats.ts`

- [ ] **Step 1: Create `src/api/services.ts`**

```typescript
// src/api/services.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export interface ProfessionalServiceDTO {
    id: string;
    tenantId: string;
    professionalProfileId: string;
    name: string;
    description: string | null;
    durationMinutes: number;
    price: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceBody {
    name: string;
    description?: string | null;
    durationMinutes: number;
    price: number;
    imageUrl?: string | null;
}

export interface UpdateServiceBody {
    name?: string;
    description?: string | null;
    durationMinutes?: number;
    price?: number;
    imageUrl?: string | null;
    isActive?: boolean;
}

export async function listServices(
    includeInactive: boolean,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO[]> {
    const query = includeInactive ? '?includeInactive=true' : '';
    return apiGet<ProfessionalServiceDTO[]>(`/professional/me/services${query}`, headers);
}

export async function createService(
    body: CreateServiceBody,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO> {
    return apiPost<ProfessionalServiceDTO>('/professional/me/services', body, headers);
}

export async function updateService(
    id: string,
    body: Partial<UpdateServiceBody>,
    headers: Record<string, string>,
): Promise<ProfessionalServiceDTO> {
    return apiPatch<ProfessionalServiceDTO>(`/professional/me/services/${id}`, body, headers);
}

export async function deleteService(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/services/${id}`, headers);
}
```

- [ ] **Step 2: Create `src/api/stats.ts`**

```typescript
// src/api/stats.ts
import { apiGet } from './_client';

export interface AutomationActivityEventDTO {
    id?: string;
    occurredAt: string;
    description: string;
}

export interface StatsWithAutomationActivityDTO {
    confirmed: number;
    scheduled: number;
    cancelled: number;
    activeContacts: number;
    automationActivity: AutomationActivityEventDTO[];
}

export async function getStatsWithAutomationActivity(
    headers: Record<string, string>,
): Promise<StatsWithAutomationActivityDTO> {
    return apiGet<StatsWithAutomationActivityDTO>(
        '/professional/me/stats?includeAutomationActivity=true',
        headers,
    );
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/api/services.ts src/api/stats.ts
git commit -m "feat(api): adiciona HTTP layers para serviços e estatísticas"
```

---

## Task 5: `src/actions/contacts.ts` — Server Actions for contacts

**Files:**

- Create: `src/actions/contacts.ts`

- [ ] **Step 1: Create `src/actions/contacts.ts`**

```typescript
// src/actions/contacts.ts
'use server';

import {
    createContact,
    deleteContact,
    listContacts,
    patchContact,
    type CreateContactDto,
    type ProfessionalContactDTO,
    type ProfessionalContactPatchBody,
} from '@/api/contacts';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const STAGES = ['new', 'engaged', 'customer', 'loyal', 'inactive'] as const;

const listParamsSchema = z.object({
    search: z.string().optional(),
    stage: z.enum(STAGES).optional(),
    tag: z.string().optional(),
    limit: z.number().int().positive().optional(),
    cursor: z.string().optional(),
});

const createSchema = z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phoneE164: z.string().optional(),
    tags: z.array(z.string()).optional(),
    stage: z.enum(STAGES).optional(),
});

const patchSchema = z.object({
    stage: z.enum(STAGES).optional(),
    tags: z.array(z.string()).optional(),
    isBlocked: z.boolean().optional(),
    name: z.string().optional(),
    email: z.string().optional(),
});

export async function listContactsAction(params: unknown): Promise<ProfessionalContactDTO[]> {
    const session = await requireSession();
    const validated = listParamsSchema.parse(params);
    return listContacts(validated, buildHeaders(session));
}

export async function createContactAction(body: unknown): Promise<ProfessionalContactDTO> {
    const session = await requireSession();
    const validated = createSchema.parse(body) as CreateContactDto;
    return createContact(validated, buildHeaders(session));
}

export async function patchContactAction(
    id: string,
    body: unknown,
): Promise<ProfessionalContactDTO> {
    const session = await requireSession();
    const validated = patchSchema.parse(body) as ProfessionalContactPatchBody;
    return patchContact(id, validated, buildHeaders(session));
}

export async function deleteContactAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteContact(id, buildHeaders(session));
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/actions/contacts.ts
git commit -m "feat(actions): adiciona Server Actions para contatos com validação Zod"
```

---

## Task 6: `src/actions/appointments.ts` — Server Actions for appointments

**Files:**

- Create: `src/actions/appointments.ts`

- [ ] **Step 1: Create `src/actions/appointments.ts`**

```typescript
// src/actions/appointments.ts
'use server';

import {
    cancelAppointment,
    createAppointment,
    finalizeAppointment,
    getAppointmentById,
    getAppointmentStats,
    getPendingClientReviews,
    getRecentAppointments,
    getSlots,
    getUpcomingAppointments,
    listAppointments,
    sendAppointmentSignal,
    type AvailableSlotsResponse,
    type CreateAppointmentResponse,
    type PendingClientReviewDTO,
    type ProfessionalAppointmentDTO,
    type ProfessionalAppointmentStatsDTO,
} from '@/api/appointments';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const SIGNAL_TYPES = [
    'on_time',
    'late',
    'no_show_unreported',
    'easy_client',
    'difficult_client',
    'great_client',
] as const;

const listParamsSchema = z.object({
    status: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
});

const statsParamsSchema = z.object({
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
});

const createSchema = z.object({
    contactId: z.string().min(1),
    serviceId: z.string().min(1),
    dateTime: z.string().min(1),
    notes: z.string().optional(),
    price: z.number().optional(),
    addressSnapshot: z.string().optional(),
});

const slotsSchema = z.object({
    date: z.string().min(1),
    serviceId: z.string().optional(),
});

const signalSchema = z.object({
    signals: z.array(z.enum(SIGNAL_TYPES)).optional(),
});

export async function listAppointmentsAction(
    params: unknown,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    const validated = listParamsSchema.parse(params);
    return listAppointments(validated, buildHeaders(session));
}

export async function getUpcomingAppointmentsAction(
    limit = 5,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    return getUpcomingAppointments(limit, buildHeaders(session));
}

export async function getRecentAppointmentsAction(
    limit = 5,
): Promise<ProfessionalAppointmentDTO[]> {
    const session = await requireSession();
    return getRecentAppointments(limit, buildHeaders(session));
}

export async function getAppointmentByIdAction(id: string): Promise<ProfessionalAppointmentDTO> {
    const session = await requireSession();
    return getAppointmentById(id, buildHeaders(session));
}

export async function cancelAppointmentAction(id: string): Promise<void> {
    const session = await requireSession();
    return cancelAppointment(id, buildHeaders(session));
}

export async function finalizeAppointmentAction(id: string): Promise<void> {
    const session = await requireSession();
    return finalizeAppointment(id, buildHeaders(session));
}

export async function createAppointmentAction(body: unknown): Promise<CreateAppointmentResponse> {
    const session = await requireSession();
    const validated = createSchema.parse(body);
    return createAppointment(validated, buildHeaders(session));
}

export async function getAppointmentStatsAction(
    params?: unknown,
): Promise<ProfessionalAppointmentStatsDTO> {
    const session = await requireSession();
    const validated = params ? statsParamsSchema.parse(params) : {};
    return getAppointmentStats(validated, buildHeaders(session));
}

export async function getPendingClientReviewsAction(): Promise<PendingClientReviewDTO[]> {
    const session = await requireSession();
    return getPendingClientReviews(buildHeaders(session));
}

export async function sendAppointmentSignalAction(id: string, body?: unknown): Promise<void> {
    const session = await requireSession();
    const validated = body ? signalSchema.parse(body) : {};
    return sendAppointmentSignal(id, validated, buildHeaders(session));
}

export async function getSlotsAction(params: unknown): Promise<AvailableSlotsResponse> {
    const session = await requireSession();
    const validated = slotsSchema.parse(params);
    return getSlots(validated.date, validated.serviceId, buildHeaders(session));
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/actions/appointments.ts
git commit -m "feat(actions): adiciona Server Actions para agendamentos com validação Zod"
```

---

## Task 7: `src/actions/services.ts` + `src/actions/stats.ts`

**Files:**

- Create: `src/actions/services.ts`
- Create: `src/actions/stats.ts`

- [ ] **Step 1: Create `src/actions/services.ts`**

```typescript
// src/actions/services.ts
'use server';

import {
    createService,
    deleteService,
    listServices,
    updateService,
    type ProfessionalServiceDTO,
} from '@/api/services';
import { requireSession } from '@/lib/auth/session';
import { z } from 'zod/v4';
import { buildHeaders } from './_client';

const createSchema = z.object({
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    durationMinutes: z.number().int().min(1),
    price: z.number().min(0),
    imageUrl: z.string().nullable().optional(),
});

const updateSchema = z.object({
    name: z.string().min(1).optional(),
    description: z.string().nullable().optional(),
    durationMinutes: z.number().int().min(1).optional(),
    price: z.number().min(0).optional(),
    imageUrl: z.string().nullable().optional(),
    isActive: z.boolean().optional(),
});

export async function listServicesAction(
    includeInactive = false,
): Promise<ProfessionalServiceDTO[]> {
    const session = await requireSession();
    return listServices(includeInactive, buildHeaders(session));
}

export async function createServiceAction(body: unknown): Promise<ProfessionalServiceDTO> {
    const session = await requireSession();
    const validated = createSchema.parse(body);
    return createService(validated, buildHeaders(session));
}

export async function updateServiceAction(
    id: string,
    body: unknown,
): Promise<ProfessionalServiceDTO> {
    const session = await requireSession();
    const validated = updateSchema.parse(body);
    return updateService(id, validated, buildHeaders(session));
}

export async function deleteServiceAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteService(id, buildHeaders(session));
}
```

- [ ] **Step 2: Create `src/actions/stats.ts`**

```typescript
// src/actions/stats.ts
'use server';

import { getStatsWithAutomationActivity, type StatsWithAutomationActivityDTO } from '@/api/stats';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getStatsWithAutomationActivityAction(): Promise<StatsWithAutomationActivityDTO> {
    const session = await requireSession();
    return getStatsWithAutomationActivity(buildHeaders(session));
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/actions/services.ts src/actions/stats.ts
git commit -m "feat(actions): adiciona Server Actions para serviços e estatísticas"
```

---

## Task 8: Migrate contatos domain

**Files:**

- Modify: `src/app/(protected)/contatos/_hooks/useProfessionalContacts.ts`
- Modify: `src/app/(protected)/contatos/_components/ContactFormModal.tsx`
- Modify: `src/app/(protected)/contatos/_components/ContatosContent.tsx`
- Modify: `src/app/(protected)/contatos/_components/ContactCard.tsx`
- Modify: `src/app/(protected)/contatos/_components/ContatosFilters.tsx`
- Modify: `src/app/(protected)/contatos/_utils/constants.ts`
- Modify: `src/app/(protected)/contatos/_utils/available-slots.ts`

- [ ] **Step 1: Migrate `useProfessionalContacts.ts`**

Replace the entire file content:

```typescript
'use client';

import {
    createContactAction,
    deleteContactAction,
    listContactsAction,
    patchContactAction,
} from '@/actions/contacts';
import type { ProfessionalContactPatchBody, ProfessionalContactStage } from '@/api/contacts';
import type { CreateContactDto } from '@/api/contacts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface UseProfessionalContactsParams {
    search?: string;
    stage?: ProfessionalContactStage;
    tag?: string;
    limit?: number;
    cursor?: string;
}

export function useProfessionalContacts(params: UseProfessionalContactsParams = {}) {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: [
            'professional',
            'contacts',
            params.search ?? '',
            params.stage ?? '',
            params.tag ?? '',
            params.cursor ?? '',
        ],
        queryFn: () => listContactsAction(params),
    });

    const createContact = useMutation({
        mutationFn: (body: CreateContactDto) => createContactAction(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const patchContact = useMutation({
        mutationFn: ({ id, body }: { id: string; body: ProfessionalContactPatchBody }) =>
            patchContactAction(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    const deleteContact = useMutation({
        mutationFn: (id: string) => deleteContactAction(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['professional', 'contacts'] });
        },
    });

    return {
        contacts: query.data ?? [],
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
        createContact,
        patchContact,
        deleteContact,
    };
}
```

- [ ] **Step 2: Update type imports in 5 files**

In `src/app/(protected)/contatos/_components/ContactFormModal.tsx`:

```
Old: import type { CreateContactDto, ProfessionalContactDTO, ProfessionalContactStage } from '@/lib/api-client';
New: import type { CreateContactDto, ProfessionalContactDTO, ProfessionalContactStage } from '@/api/contacts';
```

In `src/app/(protected)/contatos/_components/ContatosContent.tsx`:

```
Old: import type { ProfessionalContactDTO, ProfessionalContactStage } from '@/lib/api-client';
New: import type { ProfessionalContactDTO, ProfessionalContactStage } from '@/api/contacts';
```

In `src/app/(protected)/contatos/_components/ContactCard.tsx`:

```
Old: import type { ProfessionalContactDTO } from '@/lib/api-client';
New: import type { ProfessionalContactDTO } from '@/api/contacts';
```

In `src/app/(protected)/contatos/_components/ContatosFilters.tsx`:

```
Old: import type { ProfessionalContactStage } from '@/lib/api-client';
New: import type { ProfessionalContactStage } from '@/api/contacts';
```

In `src/app/(protected)/contatos/_utils/constants.ts`:

```
Old: import type { ProfessionalContactStage } from '@/lib/api-client';
New: import type { ProfessionalContactStage } from '@/api/contacts';
```

In `src/app/(protected)/contatos/_utils/available-slots.ts`:

```
Old: import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
New: import type { ProfessionalAppointmentDTO } from '@/api/appointments';
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add \
  src/app/\(protected\)/contatos/_hooks/useProfessionalContacts.ts \
  src/app/\(protected\)/contatos/_components/ContactFormModal.tsx \
  src/app/\(protected\)/contatos/_components/ContatosContent.tsx \
  src/app/\(protected\)/contatos/_components/ContactCard.tsx \
  src/app/\(protected\)/contatos/_components/ContatosFilters.tsx \
  src/app/\(protected\)/contatos/_utils/constants.ts \
  src/app/\(protected\)/contatos/_utils/available-slots.ts
git commit -m "refactor(contatos): migra hook e imports de tipo para Server Actions + src/api/"
```

---

## Task 9: Migrate agenda domain

**Files:**

- Modify: `src/app/(protected)/agenda/_hooks/useAgendaDay.ts`
- Modify: `src/app/(protected)/agenda/_components/AppointmentDetailModal.tsx`
- Modify: `src/app/(protected)/agenda/_components/AppointmentCard.tsx`

- [ ] **Step 1: Migrate `useAgendaDay.ts`**

Change the import and the `queryFn`:

Remove:

```typescript
import { professionalApi } from '@/lib/api-client';
```

Add:

```typescript
import { listAppointmentsAction } from '@/actions/appointments';
```

Change `queryFn` body from:

```typescript
queryFn: async () => {
    const params = {
        dateFrom,
        dateTo,
        status: filter === 'all' ? undefined : filter,
    };
    return professionalApi.getMyAppointments(params);
},
```

To:

```typescript
queryFn: () =>
    listAppointmentsAction({
        dateFrom,
        dateTo,
        status: filter === 'all' ? undefined : filter,
    }),
```

- [ ] **Step 2: Migrate `AppointmentDetailModal.tsx`**

Remove:

```typescript
import { professionalApi, type ProfessionalAppointmentDTO } from '@/lib/api-client';
import type { ProfessionalContactStage } from '@/lib/api-client';
```

Add:

```typescript
import { cancelAppointmentAction, getAppointmentByIdAction } from '@/actions/appointments';
import type { ProfessionalAppointmentDTO } from '@/api/appointments';
import type { ProfessionalContactStage } from '@/api/contacts';
```

Change the `queryFn`:

```
Old: queryFn: () => professionalApi.getAppointmentById(appointmentId!),
New: queryFn: () => getAppointmentByIdAction(appointmentId!),
```

Change the mutation:

```
Old: mutationFn: () => professionalApi.cancelAppointment(appointmentId!),
New: mutationFn: () => cancelAppointmentAction(appointmentId!),
```

- [ ] **Step 3: Update type import in `AppointmentCard.tsx`**

```
Old: import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
New: import type { ProfessionalAppointmentDTO } from '@/api/appointments';
```

- [ ] **Step 4: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add \
  src/app/\(protected\)/agenda/_hooks/useAgendaDay.ts \
  src/app/\(protected\)/agenda/_components/AppointmentDetailModal.tsx \
  src/app/\(protected\)/agenda/_components/AppointmentCard.tsx
git commit -m "refactor(agenda): migra hook e componentes para Server Actions + src/api/"
```

---

## Task 10: Migrate dashboard domain

**Files:**

- Modify: `src/app/(protected)/dashboard/_hooks/useUpcomingAppointments.ts`
- Modify: `src/app/(protected)/dashboard/_hooks/useRecentAppointments.ts`
- Modify: `src/app/(protected)/dashboard/_hooks/useProfessionalAppointmentStats.ts`
- Modify: `src/app/(protected)/dashboard/_hooks/useAutomationActivity.ts`
- Modify: `src/app/(protected)/dashboard/_components/UpcomingAppointments.tsx`
- Modify: `src/app/(protected)/dashboard/_components/RecentAppointments.tsx`

- [ ] **Step 1: Migrate `useUpcomingAppointments.ts`**

```typescript
'use client';

import { getUpcomingAppointmentsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

export function useUpcomingAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'upcoming', limit],
        queryFn: () => getUpcomingAppointmentsAction(limit),
    });
}
```

- [ ] **Step 2: Migrate `useRecentAppointments.ts`**

```typescript
'use client';

import { getRecentAppointmentsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';

const DEFAULT_LIMIT = 5;

export function useRecentAppointments(limit: number = DEFAULT_LIMIT) {
    return useQuery({
        queryKey: ['professional', 'appointments', 'recent', limit],
        queryFn: () => getRecentAppointmentsAction(limit),
    });
}
```

- [ ] **Step 3: Migrate `useProfessionalAppointmentStats.ts`**

```typescript
'use client';

import { getAppointmentStatsAction } from '@/actions/appointments';
import { useQuery } from '@tanstack/react-query';
import { useDashboardPeriod } from '../_context/DashboardPeriodContext';

export function useProfessionalAppointmentStats() {
    const { dateFrom, dateTo } = useDashboardPeriod();

    return useQuery({
        queryKey: ['professional', 'appointments', 'stats', dateFrom, dateTo],
        queryFn: () => getAppointmentStatsAction({ dateFrom, dateTo }),
    });
}
```

- [ ] **Step 4: Migrate `useAutomationActivity.ts`**

```typescript
'use client';

import { getStatsWithAutomationActivityAction } from '@/actions/stats';
import { useQuery } from '@tanstack/react-query';

export function useAutomationActivity() {
    const query = useQuery({
        queryKey: ['stats', 'automationActivity'],
        queryFn: () => getStatsWithAutomationActivityAction(),
    });
    const automationActivity = query.data?.automationActivity ?? [];
    return {
        ...query,
        automationActivity,
    };
}
```

- [ ] **Step 5: Update type imports in `UpcomingAppointments.tsx` and `RecentAppointments.tsx`**

In `src/app/(protected)/dashboard/_components/UpcomingAppointments.tsx`:

```
Old: import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
New: import type { ProfessionalAppointmentDTO } from '@/api/appointments';
```

In `src/app/(protected)/dashboard/_components/RecentAppointments.tsx`:

```
Old: import type { ProfessionalAppointmentDTO } from '@/lib/api-client';
New: import type { ProfessionalAppointmentDTO } from '@/api/appointments';
```

- [ ] **Step 6: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add \
  src/app/\(protected\)/dashboard/_hooks/useUpcomingAppointments.ts \
  src/app/\(protected\)/dashboard/_hooks/useRecentAppointments.ts \
  src/app/\(protected\)/dashboard/_hooks/useProfessionalAppointmentStats.ts \
  src/app/\(protected\)/dashboard/_hooks/useAutomationActivity.ts \
  src/app/\(protected\)/dashboard/_components/UpcomingAppointments.tsx \
  src/app/\(protected\)/dashboard/_components/RecentAppointments.tsx
git commit -m "refactor(dashboard): migra hooks e imports de tipo para Server Actions + src/api/"
```

---

## Task 11: Migrate servicos domain

**Files:**

- Modify: `src/app/(protected)/servicos/_hooks/useServices.ts`
- Modify: `src/app/(protected)/servicos/_components/ServicosContent.tsx`
- Modify: `src/app/(protected)/servicos/_components/ServiceFormModal.tsx`
- Modify: `src/app/(protected)/servicos/_components/ServiceCard.tsx`
- Modify: `src/app/(protected)/servicos/_components/ServicesGrid.tsx`

- [ ] **Step 1: Migrate `useServices.ts`**

Remove:

```typescript
import { professionalApi, type ProfessionalServiceDTO } from '@/lib/api-client';
```

Add:

```typescript
import { listServicesAction } from '@/actions/services';
import type { ProfessionalServiceDTO } from '@/api/services';
```

Change the `loadServices` function body from:

```typescript
const data = await professionalApi.getMyServices(includeInactive);
```

To:

```typescript
const data = await listServicesAction(includeInactive);
```

- [ ] **Step 2: Migrate `ServicosContent.tsx`**

Remove:

```typescript
import { professionalApi, type ProfessionalServiceDTO } from '@/lib/api-client';
```

Add:

```typescript
import { createServiceAction, deleteServiceAction, updateServiceAction } from '@/actions/services';
import type { ProfessionalServiceDTO } from '@/api/services';
```

Replace all `professionalApi` call sites:

```
Old: await professionalApi.updateService(editingService.id, { ... })
New: await updateServiceAction(editingService.id, { ... })

Old: await professionalApi.createService(payload)
New: await createServiceAction(payload)

Old: await professionalApi.updateService(service.id, { isActive: false })
New: await updateServiceAction(service.id, { isActive: false })

Old: await professionalApi.deleteService(id)
New: await deleteServiceAction(id)

Old: await professionalApi.updateService(id, { isActive: false })
New: await updateServiceAction(id, { isActive: false })
```

- [ ] **Step 3: Update type imports in `ServiceFormModal.tsx`, `ServiceCard.tsx`, `ServicesGrid.tsx`**

In all three files:

```
Old: import type { ProfessionalServiceDTO } from '@/lib/api-client';
New: import type { ProfessionalServiceDTO } from '@/api/services';
```

- [ ] **Step 4: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add \
  src/app/\(protected\)/servicos/_hooks/useServices.ts \
  src/app/\(protected\)/servicos/_components/ServicosContent.tsx \
  src/app/\(protected\)/servicos/_components/ServiceFormModal.tsx \
  src/app/\(protected\)/servicos/_components/ServiceCard.tsx \
  src/app/\(protected\)/servicos/_components/ServicesGrid.tsx
git commit -m "refactor(servicos): migra hook e componentes para Server Actions + src/api/"
```

---

## Task 12: Migrate `NewAppointmentModal.tsx`

**Files:**

- Modify: `src/app/(protected)/contatos/_components/NewAppointmentModal.tsx`

This component uses contacts, services, and appointments — migrate all at once.

- [ ] **Step 1: Update imports**

Remove these two lines:

```typescript
import type { ProfessionalContactDTO, ProfessionalServiceDTO } from '@/lib/api-client';
import { professionalApi } from '@/lib/api-client';
```

Add:

```typescript
import {
    createAppointmentAction,
    getSlotsAction,
    listAppointmentsAction,
} from '@/actions/appointments';
import { listServicesAction } from '@/actions/services';
import type { ProfessionalContactDTO } from '@/api/contacts';
import type { ProfessionalServiceDTO } from '@/api/services';
```

- [ ] **Step 2: Replace `professionalApi` call sites**

There are 4 call sites. Replace each:

```
Old: queryFn: () => professionalApi.getMyServices(false),
New: queryFn: () => listServicesAction(false),
```

```
Old: ? professionalApi.getMySlots(dateFrom, selectedService?.id)
New: ? getSlotsAction({ date: dateFrom, serviceId: selectedService?.id })
```

```
Old: ? professionalApi.getMyAppointments({ dateFrom, dateTo })
New: ? listAppointmentsAction({ dateFrom, dateTo })
```

```
Old: professionalApi.createAppointment({
         contactId: selectedContact.id,
         serviceId: selectedService.id,
         dateTime: selectedSlot,
         ...
     })
New: createAppointmentAction({
         contactId: selectedContact.id,
         serviceId: selectedService.id,
         dateTime: selectedSlot,
         ...
     })
```

(Preserve all other arguments in the `createAppointment` call as-is.)

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/\(protected\)/contatos/_components/NewAppointmentModal.tsx
git commit -m "refactor(contatos): migra NewAppointmentModal para Server Actions"
```

---

## Task 13: Tailwind v4 — replace pixel arbitrary values with named scale utilities

Tailwind v4 uses `--spacing: 0.25rem` as its continuous base unit, generating `w-N = N × 0.25rem` for any integer N. Values that are multiples of 4px map cleanly to named utilities and benefit from rem-based scaling (respects browser font-size preferences). There is no upper limit — `w-105` (420px) and `max-w-100` (400px) are valid named utilities.

**Files and exact replacements:**

| File                                                                                    | Old class          | New class      |
| --------------------------------------------------------------------------------------- | ------------------ | -------------- |
| `src/app/(auth)/login/_components/TenantSelector.tsx`                                   | `min-w-[280px]`    | `min-w-70`     |
| `src/app/(protected)/_components/Sidebar.tsx`                                           | `min-w-[140px]`    | `min-w-35`     |
| `src/app/(protected)/configuracoes/_components/ConfiguracoesSidebar.tsx`                | `min-w-[120px]`    | `min-w-30`     |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioSidebar.tsx`        | `max-w-[200px]`    | `max-w-50`     |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioSidebar.tsx`        | `min-w-[160px]`    | `min-w-40`     |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx` | `max-w-[200px]`    | `max-w-50`     |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx` | `min-w-[160px]`    | `min-w-40`     |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppEmbeddedSignupStep.tsx` | `min-h-[280px]`    | `min-h-70`     |
| `src/app/(protected)/contatos/_components/ContatosFilters.tsx`                          | `min-w-[180px]`    | `min-w-45`     |
| `src/app/(protected)/expediente/_components/DayRowCard.tsx`                             | `min-w-[120px]`    | `min-w-30`     |
| `src/app/(protected)/expediente/_components/ExpedienteContent.tsx`                      | `max-w-[260px]`    | `max-w-65`     |
| `src/app/(protected)/meu-perfil/_components/BiografiaForm.tsx`                          | `min-h-[120px]`    | `min-h-30`     |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilMetrics.tsx`                       | `w-[180px]` (×2)   | `w-45`         |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx`                       | `w-[420px]`        | `w-105`        |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx`                       | `md:max-w-[420px]` | `md:max-w-105` |
| `src/app/(protected)/meu-perfil/_components/PerfilTabs.tsx`                             | `min-h-[200px]`    | `min-h-50`     |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`               | `max-w-[200px]`    | `max-w-50`     |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`               | `min-w-[160px]`    | `min-w-40`     |
| `src/app/(protected)/presencia/_components/PresenciaSidebar.tsx`                        | `pl-[12px]` (×2)   | `pl-3`         |
| `src/app/(protected)/presencia/_components/PresenciaSidebar.tsx`                        | `min-h-[20px]`     | `min-h-5`      |
| `src/app/(protected)/servicos/_components/ImageDropzone.tsx`                            | `min-h-[120px]`    | `min-h-30`     |
| `src/app/(protected)/servicos/_components/ServicosFilters.tsx`                          | `min-w-[180px]`    | `min-w-45`     |
| `src/lib/ui/alert-dialog.tsx`                                                           | `max-w-[400px]`    | `max-w-100`    |
| `src/lib/ui/tooltip.tsx`                                                                | `max-w-[280px]`    | `max-w-70`     |

**Keep as-is** (intentional off-grid or already rem):

- `text-[10px]` — no named utility (scale starts at `text-xs` = 12px)
- `-left-[23px]` — intentional off-grid alignment
- `min-w-[32rem]`, `min-h-[12rem]`, `max-w-[26rem]`, `max-w-[12rem]`, `min-w-[12rem]` — already rem
- `min-[1400px]:*` — custom breakpoint, not a sizing utility

- [ ] **Step 1: Apply all replacements listed in the table above**

Edit each file listed and apply the exact string replacement. For files with multiple replacements, apply all in one edit.

- [ ] **Step 2: Verify TypeScript (no class changes affect TS)**

```bash
npx tsc --noEmit
```

Expected: no errors (Tailwind classes don't affect TypeScript).

- [ ] **Step 3: Verify no remaining replaceable px values**

```bash
grep -rEn "\-\[[0-9]+(px)\]" src/ --include="*.tsx" --include="*.ts"
```

Expected output should only contain the legitimate keep-as-is values listed above (`text-[10px]`, `-left-[23px]`).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "refactor(ui): substitui valores px arbitrários por utilitários nomeados do Tailwind v4"
```
