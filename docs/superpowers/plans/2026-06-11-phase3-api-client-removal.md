# Phase 3: API-Client Removal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate all remaining `src/lib/api-client/` domains (profile, availability, conversations, assistant, presencia metrics, google-calendar, whatsapp) to the Zero Trust Server Actions architecture, restore WebSocket connectivity, then delete `src/lib/api-client/` entirely.

**Architecture:** Same pattern as Phase 2 — each domain gets a stateless HTTP layer in `src/api/<domain>.ts` (explicit headers, no singletons) and a Server Actions file in `src/actions/<domain>.ts` (reads session from httpOnly cookie, validates with Zod, delegates to `src/api/`). All hooks are migrated from direct `apiClient.*` calls to Server Actions via React Query. WebSocket connectivity is restored by exposing the session token via a Server Action exclusively for the WS handshake.

**Tech Stack:** Next.js 15 App Router, Server Actions (`"use server"`), `@tanstack/react-query`, Zod v4 (`zod/v4`), TypeScript.

> **No test runner configured.** Every task verifies with `npx tsc --noEmit`.

---

## File Map

### Created

| File                                | Responsibility                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| `src/api/profile.ts`                | GET/PATCH `/professional/me` + GET/POST/PATCH/DELETE `/professional/me/addresses` |
| `src/api/availability.ts`           | GET/PUT `/professional/me/availability`                                           |
| `src/api/conversations.ts`          | GET/POST for conversations, messages, toggle-auto-reply, send-message             |
| `src/api/assistant.ts`              | CRUD for `/assistant/profile/*`                                                   |
| `src/api/presencia.ts`              | GET `/presencia/metrics`                                                          |
| `src/api/google-calendar.ts`        | GET `/professional/me/google-calendar/auth-url` + connections                     |
| `src/api/whatsapp.ts`               | GET/POST/PATCH/DELETE `/whatsapp/connections`                                     |
| `src/actions/profile.ts`            | Server Actions for profile + addresses                                            |
| `src/actions/availability.ts`       | Server Actions for availability                                                   |
| `src/actions/conversations.ts`      | Server Actions for conversations + messages                                       |
| `src/actions/assistant.ts`          | Server Actions for assistant profiles                                             |
| `src/actions/presencia.ts`          | Server Action for presencia metrics                                               |
| `src/actions/google-calendar.ts`    | Server Actions for google calendar                                                |
| `src/actions/whatsapp.ts`           | Server Actions for whatsapp connections                                           |
| `src/lib/presencia/ws-presencia.ts` | WebSocket URL builder (moved from api-client, updated to use clientEnv)           |

### Modified

| File                                                                                     | Change                                                                              |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `src/actions/auth.ts`                                                                    | Add `getWsTokenAction()` — returns token for WS handshake                           |
| `src/app/(protected)/expediente/_hooks/useAvailability.ts`                               | Replace `professionalApi.*` with Server Actions                                     |
| `src/app/(protected)/expediente/_utils/availability.ts`                                  | Update type import to `@/api/availability`                                          |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilContent.tsx`                        | Replace `professionalApi.getMyProfile()` with action                                |
| `src/app/(protected)/meu-perfil/_components/PerfilTabs.tsx`                              | Replace api-client calls with actions                                               |
| `src/app/(protected)/meu-perfil/_components/BiografiaForm.tsx`                           | Update type import to `@/api/profile`                                               |
| `src/app/(protected)/meu-perfil/_components/DadosPessoaisForm.tsx`                       | Update type import to `@/api/profile`                                               |
| `src/app/(protected)/meu-perfil/_components/EnderecoForm.tsx`                            | Update type imports and api calls                                                   |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx`                        | Update type import to `@/api/profile`                                               |
| `src/app/(protected)/meu-perfil/_components/ProfilePhotoModal.tsx`                       | Replace api-client calls with actions                                               |
| `src/app/(protected)/meu-perfil/_components/MeuPerfilMetrics.tsx`                        | Replace `presenciaApi` with action                                                  |
| `src/app/(protected)/meu-perfil/_components/AvaliacoesPendentesTable.tsx`                | Replace `professionalApi.getPendingClientReviews` with existing action              |
| `src/app/(protected)/meu-perfil/_components/ReviewResponseStep.tsx`                      | Update type import to `@/api/appointments`                                          |
| `src/app/(protected)/meu-perfil/_hooks/useReviewResponseModal.ts`                        | Replace `professionalApi.sendAppointmentSignal` with existing action                |
| `src/app/(protected)/meu-perfil/_utils/review-response-steps.ts`                         | Update type import to `@/api/appointments`                                          |
| `src/app/(protected)/presencia/_components/PresenciaContent.tsx`                         | Replace api-client calls with actions; update type imports                          |
| `src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx`            | Replace `professionalContactsApi` with `listContactsAction`                         |
| `src/app/(protected)/presencia/_components/ChatWindow.tsx`                               | Update type import to `@/api/contacts`                                              |
| `src/app/(protected)/presencia/_hooks/usePresenciaConversations.ts`                      | Replace `conversationApi` with action                                               |
| `src/app/(protected)/presencia/_hooks/useChat.ts`                                        | Replace `conversationApi` with actions                                              |
| `src/app/(protected)/presencia/_hooks/usePresenciaWebSocket.ts`                          | Enable WS via `getWsTokenAction`; update import to `src/lib/presencia/ws-presencia` |
| `src/app/(protected)/painel-presencia/_hooks/useAssistantProfiles.ts`                    | Replace `assistantApi` with actions                                                 |
| `src/app/(protected)/painel-presencia/_components/ProfileFormTabs.tsx`                   | Update type import to `@/api/assistant`                                             |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`                | Update type import to `@/api/assistant`                                             |
| `src/app/(protected)/painel-presencia/_utils/constants.ts`                               | Update type import to `@/api/assistant`                                             |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx` | Replace `googleCalendarApi` with action                                             |
| `src/app/(protected)/configuracoes/calendario/_hooks/useCalendarioConnections.ts`        | Replace `googleCalendarApi` with action                                             |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx`  | Update type import to `@/api/whatsapp`                                              |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx`         | Update type import to `@/api/whatsapp`                                              |
| `src/app/(protected)/configuracoes/whatsapp/_hooks/useWhatsAppConnections.ts`            | Replace `whatsappApi` with actions                                                  |
| `src/lib/config/env.client.ts`                                                           | Remove deprecated `getApiBaseUrl()`                                                 |

### Deleted

| File                                     | Reason                                        |
| ---------------------------------------- | --------------------------------------------- |
| `src/lib/api-client/` (entire directory) | Fully replaced by `src/api/` + `src/actions/` |

---

## Task 1: `src/api/profile.ts` + `src/api/availability.ts`

**Files:**

- Create: `src/api/profile.ts`
- Create: `src/api/availability.ts`

- [ ] **Step 1: Create `src/api/profile.ts`**

```typescript
// src/api/profile.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export interface ProfessionalProfile {
    allowOverrun?: boolean;
    bio?: string | null;
    photoUrl?: string | null;
    name?: string | null;
    phone?: string | null;
    phoneE164?: string | null;
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    [key: string]: unknown;
}

export interface ProfessionalAddressDTO {
    id: string;
    label?: string | null;
    street?: string | null;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city?: string | null;
    state?: string | null;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
    [key: string]: unknown;
}

export interface CreateAddressBody {
    label?: string | null;
    street: string;
    number?: string | null;
    complement?: string | null;
    neighborhood?: string | null;
    city: string;
    state: string;
    zipCode?: string | null;
    country?: string | null;
    lat?: number | null;
    lng?: number | null;
    isPrimary?: boolean;
}

export async function getMyProfile(headers: Record<string, string>): Promise<ProfessionalProfile> {
    return apiGet<ProfessionalProfile>('/professional/me', headers);
}

export async function patchMyProfile(
    body: Partial<ProfessionalProfile>,
    headers: Record<string, string>,
): Promise<ProfessionalProfile> {
    return apiPatch<ProfessionalProfile>('/professional/me', body, headers);
}

export async function getAddresses(
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO[]> {
    return apiGet<ProfessionalAddressDTO[]>('/professional/me/addresses', headers);
}

export async function createAddress(
    body: CreateAddressBody,
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO> {
    return apiPost<ProfessionalAddressDTO>('/professional/me/addresses', body, headers);
}

export async function patchAddress(
    id: string,
    body: Partial<CreateAddressBody>,
    headers: Record<string, string>,
): Promise<ProfessionalAddressDTO> {
    return apiPatch<ProfessionalAddressDTO>(`/professional/me/addresses/${id}`, body, headers);
}

export async function deleteAddress(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/professional/me/addresses/${id}`, headers);
}
```

- [ ] **Step 2: Create `src/api/availability.ts`**

```typescript
// src/api/availability.ts
import { apiGet, apiPut } from './_client';

export interface AvailabilityItemDto {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export interface AvailabilityResponse {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
}

export async function getMyAvailability(
    headers: Record<string, string>,
): Promise<AvailabilityResponse[]> {
    return apiGet<AvailabilityResponse[]>('/professional/me/availability', headers);
}

export async function putMyAvailability(
    items: AvailabilityItemDto[],
    headers: Record<string, string>,
): Promise<AvailabilityResponse[]> {
    return apiPut<AvailabilityResponse[]>('/professional/me/availability', { items }, headers);
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/api/profile.ts src/api/availability.ts
git commit -m "feat(api): adiciona HTTP layers para perfil e disponibilidade"
```

---

## Task 2: `src/api/conversations.ts`

**Files:**

- Create: `src/api/conversations.ts`

- [ ] **Step 1: Create `src/api/conversations.ts`**

```typescript
// src/api/conversations.ts
import { apiGet, apiPost } from './_client';

export interface ConversationListItem {
    id: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    lastMessagePreview: string | null;
    lastMessageAt?: string | null;
    updatedAt: string;
}

export interface ConversationDetail {
    id: string;
    tenantId: string;
    clientIdentifier: string;
    autoReplyEnabled: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface MessageDTO {
    id: string;
    conversationId: string;
    sender: 'client' | 'presencia' | 'professional';
    channel: string;
    contentText: string;
    contentImageUrl?: string;
    contentAudioUrl?: string;
    createdAt: string;
}

export interface SendMessageBody {
    contentText: string;
    contentImageUrl?: string;
    contentAudioUrl?: string;
    fromProfessional?: boolean;
}

export interface SendMessageResponse {
    contentText: string;
}

export interface ToggleAutoReplyResponse {
    autoReplyEnabled: boolean;
}

export async function getConversations(
    headers: Record<string, string>,
): Promise<ConversationListItem[]> {
    return apiGet<ConversationListItem[]>('/conversation', headers);
}

export async function getConversation(
    id: string,
    headers: Record<string, string>,
): Promise<ConversationDetail> {
    return apiGet<ConversationDetail>(`/conversation/${id}`, headers);
}

export async function getMessages(
    id: string,
    params: { limit?: number; before?: string },
    headers: Record<string, string>,
): Promise<MessageDTO[]> {
    const searchParams = new URLSearchParams();
    if (params.limit != null) searchParams.set('limit', String(params.limit));
    if (params.before) searchParams.set('before', params.before);
    const query = searchParams.toString();
    const path = query ? `/conversation/${id}/messages?${query}` : `/conversation/${id}/messages`;
    return apiGet<MessageDTO[]>(path, headers);
}

export async function toggleAutoReply(
    id: string,
    headers: Record<string, string>,
): Promise<ToggleAutoReplyResponse> {
    return apiPost<ToggleAutoReplyResponse>(`/conversation/${id}/toggle-auto-reply`, {}, headers);
}

export async function sendMessage(
    id: string,
    body: SendMessageBody,
    headers: Record<string, string>,
): Promise<SendMessageResponse> {
    return apiPost<SendMessageResponse>(`/conversation/${id}/message`, body, headers);
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/api/conversations.ts
git commit -m "feat(api): adiciona HTTP layer para conversas e mensagens"
```

---

## Task 3: `src/api/assistant.ts` + `src/api/presencia.ts` + `src/api/google-calendar.ts` + `src/api/whatsapp.ts`

**Files:**

- Create: `src/api/assistant.ts`
- Create: `src/api/presencia.ts`
- Create: `src/api/google-calendar.ts`
- Create: `src/api/whatsapp.ts`

- [ ] **Step 1: Create `src/api/assistant.ts`**

```typescript
// src/api/assistant.ts
import { apiDelete, apiGet, apiPost, apiPut } from './_client';

export interface AssistantProfileDTO {
    name: string;
    isActive?: boolean;
    tone: 'Elegant_Warmth' | 'Charismatic' | 'friendly' | 'warm' | 'professional' | 'direct';
    speakingStyle: string;
    toneAdjustmentsByIntent: Record<string, { styleModifier: string; temperature: number }>;
    intentModes: Record<string, string>;
    salesStrategy: string;
    linguisticTraits: {
        openings: string[];
        fillers: string[];
        empathyMarkers: string[];
        clarificationTactics: string[];
    };
    avoid: string[];
    principles: string[];
    personaBackground: string;
}

export interface AssistantProfileListItem {
    id: string;
    name: string;
    isDefault: boolean;
}

export async function getDefaultProfile(
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiGet<AssistantProfileDTO>('/assistant/profile/default', headers);
}

export async function updateDefaultProfile(
    profile: Partial<AssistantProfileDTO>,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPut<AssistantProfileDTO>('/assistant/profile/default', profile, headers);
}

export async function getAllProfiles(
    headers: Record<string, string>,
): Promise<AssistantProfileListItem[]> {
    return apiGet<AssistantProfileListItem[]>('/assistant/profiles', headers);
}

export async function getProfile(
    id: string,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiGet<AssistantProfileDTO>(`/assistant/profile/${id}`, headers);
}

export async function createProfile(
    id: string,
    profile: AssistantProfileDTO,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPost<AssistantProfileDTO>('/assistant/profile', { id, profile }, headers);
}

export async function updateProfile(
    id: string,
    profile: Partial<AssistantProfileDTO>,
    headers: Record<string, string>,
): Promise<AssistantProfileDTO> {
    return apiPut<AssistantProfileDTO>(`/assistant/profile/${id}`, profile, headers);
}

export async function deleteProfile(id: string, headers: Record<string, string>): Promise<void> {
    return apiDelete(`/assistant/profile/${id}`, headers);
}

export async function setDefaultProfile(
    id: string,
    headers: Record<string, string>,
): Promise<{ success: boolean }> {
    return apiPost<{ success: boolean }>(`/assistant/profile/${id}/set-default`, {}, headers);
}
```

- [ ] **Step 2: Create `src/api/presencia.ts`**

```typescript
// src/api/presencia.ts
import { apiGet } from './_client';

export interface PresenciaMetricsDTO {
    bookingCompletionRate: number;
    noShowRate: number;
    avgTimeToBookMinutes: number | null;
    activeConfirmationSuccessRate: number;
    triggerConversionRate: number;
    avgUnknownStreak: number;
    totalConversations: number;
    totalAppointments: number;
    totalTriggersFired: number;
    totalTriggersCompleted: number;
}

export interface PresenciaMetricsParams {
    dateFrom?: string;
    dateTo?: string;
}

export async function getPresenciaMetrics(
    params: PresenciaMetricsParams,
    headers: Record<string, string>,
): Promise<PresenciaMetricsDTO> {
    const searchParams = new URLSearchParams();
    if (params.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) searchParams.set('dateTo', params.dateTo);
    const query = searchParams.toString();
    const path = query ? `/presencia/metrics?${query}` : '/presencia/metrics';
    return apiGet<PresenciaMetricsDTO>(path, headers);
}
```

- [ ] **Step 3: Create `src/api/google-calendar.ts`**

```typescript
// src/api/google-calendar.ts
import { ApiError, apiGet } from './_client';

export interface GoogleCalendarAuthUrlResponse {
    url: string;
}

export interface GoogleCalendarConnection {
    id: string;
    calendarId: string;
    googleUserId: string;
    watchActive: boolean;
    watchExpiration: string;
    createdAt: string;
}

export interface GoogleCalendarConnectionsResponse {
    connection: GoogleCalendarConnection | null;
}

export async function getGoogleCalendarAuthUrl(headers: Record<string, string>): Promise<string> {
    const data = await apiGet<GoogleCalendarAuthUrlResponse>(
        '/professional/me/google-calendar/auth-url',
        headers,
    );
    return data.url;
}

export async function getGoogleCalendarConnections(
    headers: Record<string, string>,
): Promise<GoogleCalendarConnectionsResponse> {
    try {
        const data = await apiGet<GoogleCalendarConnectionsResponse>(
            '/professional/me/google-calendar/connections',
            headers,
        );
        return data ?? { connection: null };
    } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
            return { connection: null };
        }
        throw err;
    }
}
```

- [ ] **Step 4: Create `src/api/whatsapp.ts`**

```typescript
// src/api/whatsapp.ts
import { apiDelete, apiGet, apiPatch, apiPost } from './_client';

export type WhatsAppConnectionType = 'coex' | 'embedded_signup';

export type WhatsAppConnectionStatus =
    | 'pending_verification'
    | 'connected'
    | 'disconnected'
    | 'error';

export interface WhatsAppConnectionListItem {
    id: string;
    connectionType: WhatsAppConnectionType;
    phoneNumberMasked: string;
    displayName?: string | null;
    isDefault: boolean;
    status: WhatsAppConnectionStatus;
}

export interface WhatsAppConnectionsResponse {
    connections: WhatsAppConnectionListItem[];
}

export interface PostWhatsAppConnectionBody {
    code: string;
    waba_id: string;
    phone_number_id: string;
    connection_type?: WhatsAppConnectionType;
}

export interface PatchWhatsAppConnectionBody {
    displayName?: string | null;
    isDefault?: boolean;
}

export async function getWhatsAppConnections(
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem[]> {
    const res = await apiGet<WhatsAppConnectionsResponse | WhatsAppConnectionListItem[]>(
        '/whatsapp/connections',
        headers,
    );
    if (Array.isArray(res)) return res;
    return (res as WhatsAppConnectionsResponse)?.connections ?? [];
}

export async function createWhatsAppConnection(
    body: PostWhatsAppConnectionBody,
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem> {
    return apiPost<WhatsAppConnectionListItem>('/whatsapp/connections', body, headers);
}

export async function patchWhatsAppConnection(
    id: string,
    body: PatchWhatsAppConnectionBody,
    headers: Record<string, string>,
): Promise<WhatsAppConnectionListItem> {
    return apiPatch<WhatsAppConnectionListItem>(`/whatsapp/connections/${id}`, body, headers);
}

export async function deleteWhatsAppConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiDelete(`/whatsapp/connections/${id}`, headers);
}

export async function setDefaultWhatsAppConnection(
    id: string,
    headers: Record<string, string>,
): Promise<void> {
    return apiPatch<void>(`/whatsapp/connections/${id}`, { isDefault: true }, headers);
}
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/api/assistant.ts src/api/presencia.ts src/api/google-calendar.ts src/api/whatsapp.ts
git commit -m "feat(api): adiciona HTTP layers para assistente, métricas, Google Calendar e WhatsApp"
```

---

## Task 4: `src/actions/profile.ts` + `src/actions/availability.ts`

**Files:**

- Create: `src/actions/profile.ts`
- Create: `src/actions/availability.ts`

- [ ] **Step 1: Create `src/actions/profile.ts`**

```typescript
// src/actions/profile.ts
'use server';

import {
    createAddress,
    deleteAddress,
    getAddresses,
    getMyProfile,
    patchAddress,
    patchMyProfile,
    type CreateAddressBody,
    type ProfessionalAddressDTO,
    type ProfessionalProfile,
} from '@/api/profile';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getProfileAction(): Promise<ProfessionalProfile> {
    const session = await requireSession();
    return getMyProfile(buildHeaders(session));
}

export async function patchProfileAction(
    body: Partial<ProfessionalProfile>,
): Promise<ProfessionalProfile> {
    const session = await requireSession();
    return patchMyProfile(body, buildHeaders(session));
}

export async function getAddressesAction(): Promise<ProfessionalAddressDTO[]> {
    const session = await requireSession();
    return getAddresses(buildHeaders(session));
}

export async function createAddressAction(
    body: CreateAddressBody,
): Promise<ProfessionalAddressDTO> {
    const session = await requireSession();
    return createAddress(body, buildHeaders(session));
}

export async function patchAddressAction(
    id: string,
    body: Partial<CreateAddressBody>,
): Promise<ProfessionalAddressDTO> {
    const session = await requireSession();
    return patchAddress(id, body, buildHeaders(session));
}

export async function deleteAddressAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteAddress(id, buildHeaders(session));
}
```

- [ ] **Step 2: Create `src/actions/availability.ts`**

```typescript
// src/actions/availability.ts
'use server';

import {
    getMyAvailability,
    putMyAvailability,
    type AvailabilityItemDto,
    type AvailabilityResponse,
} from '@/api/availability';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getAvailabilityAction(): Promise<AvailabilityResponse[]> {
    const session = await requireSession();
    return getMyAvailability(buildHeaders(session));
}

export async function putAvailabilityAction(
    items: AvailabilityItemDto[],
): Promise<AvailabilityResponse[]> {
    const session = await requireSession();
    return putMyAvailability(items, buildHeaders(session));
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/actions/profile.ts src/actions/availability.ts
git commit -m "feat(actions): adiciona Server Actions para perfil e disponibilidade"
```

---

## Task 5: `src/actions/conversations.ts`

**Files:**

- Create: `src/actions/conversations.ts`

- [ ] **Step 1: Create `src/actions/conversations.ts`**

```typescript
// src/actions/conversations.ts
'use server';

import {
    getConversation,
    getConversations,
    getMessages,
    sendMessage,
    toggleAutoReply,
    type ConversationDetail,
    type ConversationListItem,
    type MessageDTO,
    type SendMessageBody,
    type SendMessageResponse,
    type ToggleAutoReplyResponse,
} from '@/api/conversations';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getConversationsAction(): Promise<ConversationListItem[]> {
    const session = await requireSession();
    return getConversations(buildHeaders(session));
}

export async function getConversationAction(id: string): Promise<ConversationDetail> {
    const session = await requireSession();
    return getConversation(id, buildHeaders(session));
}

export async function getMessagesAction(
    id: string,
    params: { limit?: number; before?: string } = {},
): Promise<MessageDTO[]> {
    const session = await requireSession();
    return getMessages(id, params, buildHeaders(session));
}

export async function toggleAutoReplyAction(id: string): Promise<ToggleAutoReplyResponse> {
    const session = await requireSession();
    return toggleAutoReply(id, buildHeaders(session));
}

export async function sendMessageAction(
    id: string,
    body: SendMessageBody,
): Promise<SendMessageResponse> {
    const session = await requireSession();
    return sendMessage(id, body, buildHeaders(session));
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/actions/conversations.ts
git commit -m "feat(actions): adiciona Server Actions para conversas e mensagens"
```

---

## Task 6: Remaining actions files

**Files:**

- Create: `src/actions/assistant.ts`
- Create: `src/actions/presencia.ts`
- Create: `src/actions/google-calendar.ts`
- Create: `src/actions/whatsapp.ts`

- [ ] **Step 1: Create `src/actions/assistant.ts`**

```typescript
// src/actions/assistant.ts
'use server';

import {
    createProfile,
    deleteProfile,
    getAllProfiles,
    getDefaultProfile,
    getProfile,
    setDefaultProfile,
    updateDefaultProfile,
    updateProfile,
    type AssistantProfileDTO,
    type AssistantProfileListItem,
} from '@/api/assistant';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getDefaultProfileAction(): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return getDefaultProfile(buildHeaders(session));
}

export async function updateDefaultProfileAction(
    profile: Partial<AssistantProfileDTO>,
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return updateDefaultProfile(profile, buildHeaders(session));
}

export async function getAllProfilesAction(): Promise<AssistantProfileListItem[]> {
    const session = await requireSession();
    return getAllProfiles(buildHeaders(session));
}

export async function getProfileAction(id: string): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return getProfile(id, buildHeaders(session));
}

export async function createProfileAction(
    id: string,
    profile: AssistantProfileDTO,
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return createProfile(id, profile, buildHeaders(session));
}

export async function updateProfileAction(
    id: string,
    profile: Partial<AssistantProfileDTO>,
): Promise<AssistantProfileDTO> {
    const session = await requireSession();
    return updateProfile(id, profile, buildHeaders(session));
}

export async function deleteProfileAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteProfile(id, buildHeaders(session));
}

export async function setDefaultProfileAction(id: string): Promise<{ success: boolean }> {
    const session = await requireSession();
    return setDefaultProfile(id, buildHeaders(session));
}
```

- [ ] **Step 2: Create `src/actions/presencia.ts`**

```typescript
// src/actions/presencia.ts
'use server';

import {
    getPresenciaMetrics,
    type PresenciaMetricsDTO,
    type PresenciaMetricsParams,
} from '@/api/presencia';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getPresenciaMetricsAction(
    params: PresenciaMetricsParams = {},
): Promise<PresenciaMetricsDTO> {
    const session = await requireSession();
    return getPresenciaMetrics(params, buildHeaders(session));
}
```

- [ ] **Step 3: Create `src/actions/google-calendar.ts`**

```typescript
// src/actions/google-calendar.ts
'use server';

import {
    getGoogleCalendarAuthUrl,
    getGoogleCalendarConnections,
    type GoogleCalendarConnectionsResponse,
} from '@/api/google-calendar';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getCalendarAuthUrlAction(): Promise<string> {
    const session = await requireSession();
    return getGoogleCalendarAuthUrl(buildHeaders(session));
}

export async function getCalendarConnectionsAction(): Promise<GoogleCalendarConnectionsResponse> {
    const session = await requireSession();
    return getGoogleCalendarConnections(buildHeaders(session));
}
```

- [ ] **Step 4: Create `src/actions/whatsapp.ts`**

```typescript
// src/actions/whatsapp.ts
'use server';

import {
    createWhatsAppConnection,
    deleteWhatsAppConnection,
    getWhatsAppConnections,
    patchWhatsAppConnection,
    setDefaultWhatsAppConnection,
    type PatchWhatsAppConnectionBody,
    type PostWhatsAppConnectionBody,
    type WhatsAppConnectionListItem,
} from '@/api/whatsapp';
import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';

export async function getWhatsAppConnectionsAction(): Promise<WhatsAppConnectionListItem[]> {
    const session = await requireSession();
    return getWhatsAppConnections(buildHeaders(session));
}

export async function createWhatsAppConnectionAction(
    body: PostWhatsAppConnectionBody,
): Promise<WhatsAppConnectionListItem> {
    const session = await requireSession();
    return createWhatsAppConnection(body, buildHeaders(session));
}

export async function patchWhatsAppConnectionAction(
    id: string,
    body: PatchWhatsAppConnectionBody,
): Promise<WhatsAppConnectionListItem> {
    const session = await requireSession();
    return patchWhatsAppConnection(id, body, buildHeaders(session));
}

export async function deleteWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return deleteWhatsAppConnection(id, buildHeaders(session));
}

export async function setDefaultWhatsAppConnectionAction(id: string): Promise<void> {
    const session = await requireSession();
    return setDefaultWhatsAppConnection(id, buildHeaders(session));
}
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/actions/assistant.ts src/actions/presencia.ts src/actions/google-calendar.ts src/actions/whatsapp.ts
git commit -m "feat(actions): adiciona Server Actions para assistente, métricas, Google Calendar e WhatsApp"
```

---

## Task 7: Migrate `expediente` domain

**Files:**

- Modify: `src/app/(protected)/expediente/_hooks/useAvailability.ts`
- Modify: `src/app/(protected)/expediente/_utils/availability.ts`

- [ ] **Step 1: Migrate `useAvailability.ts`**

Replace the two api-client imports:

```
Old: import { professionalApi, type AvailabilityItemDto, type AvailabilityResponse } from '@/lib/api-client';
New: import { getAvailabilityAction, putAvailabilityAction } from '@/actions/availability';
     import { patchProfileAction } from '@/actions/profile';
     import type { AvailabilityItemDto, AvailabilityResponse } from '@/api/availability';
```

Replace `professionalApi.getMyAvailability()` with `getAvailabilityAction()`:

```
Old: const data = await professionalApi.getMyAvailability();
New: const data = await getAvailabilityAction();
```

Replace `professionalApi.getMyProfile()` with `getProfileAction()`:

```
Old: const profile = await professionalApi.getMyProfile();
New: import { getProfileAction } from '@/actions/profile'; (already added above)
     const profile = await getProfileAction();
```

Replace `professionalApi.putMyAvailability(items)` with `putAvailabilityAction(items)`:

```
Old: const updated = await professionalApi.putMyAvailability(items);
New: const updated = await putAvailabilityAction(items);
```

Replace `professionalApi.patchMyProfile({ allowOverrun })` with `patchProfileAction({ allowOverrun })`:

```
Old: await professionalApi.patchMyProfile({ allowOverrun });
New: await patchProfileAction({ allowOverrun });
```

- [ ] **Step 2: Migrate `availability.ts` (util)**

```
Old: import type { AvailabilityResponse } from '@/lib/api-client';
New: import type { AvailabilityResponse } from '@/api/availability';
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add "src/app/(protected)/expediente/_hooks/useAvailability.ts" "src/app/(protected)/expediente/_utils/availability.ts"
git commit -m "refactor(expediente): migra hook e utils para Server Actions + src/api/"
```

---

## Task 8: Migrate `meu-perfil` — profile and addresses

**Files:**

- Modify: `src/app/(protected)/meu-perfil/_components/MeuPerfilContent.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/PerfilTabs.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/BiografiaForm.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/DadosPessoaisForm.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/EnderecoForm.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/ProfilePhotoModal.tsx`

- [ ] **Step 1: Migrate `MeuPerfilContent.tsx`**

```
Old: import { professionalApi } from '@/lib/api-client';
New: import { getProfileAction } from '@/actions/profile';
```

```
Old: queryFn: () => professionalApi.getMyProfile(),
New: queryFn: () => getProfileAction(),
```

- [ ] **Step 2: Migrate `PerfilTabs.tsx`**

```
Old: import { professionalApi, type ProfessionalProfile } from '@/lib/api-client';
New: import { getProfileAction, patchProfileAction } from '@/actions/profile';
     import type { ProfessionalProfile } from '@/api/profile';
```

```
Old: queryFn: () => professionalApi.getMyProfile(),
New: queryFn: () => getProfileAction(),
```

```
Old: mutationFn: (body: Partial<ProfessionalProfile>) => professionalApi.patchMyProfile(body),
New: mutationFn: (body: Partial<ProfessionalProfile>) => patchProfileAction(body),
```

- [ ] **Step 3: Update type imports in 3 components**

In `src/app/(protected)/meu-perfil/_components/BiografiaForm.tsx`:

```
Old: import type { ProfessionalProfile } from '@/lib/api-client';
New: import type { ProfessionalProfile } from '@/api/profile';
```

In `src/app/(protected)/meu-perfil/_components/DadosPessoaisForm.tsx`:

```
Old: import type { ProfessionalProfile } from '@/lib/api-client';
New: import type { ProfessionalProfile } from '@/api/profile';
```

In `src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx`:

```
Old: import type { ProfessionalProfile } from '@/lib/api-client';
New: import type { ProfessionalProfile } from '@/api/profile';
```

- [ ] **Step 4: Migrate `EnderecoForm.tsx`**

Read the file first to see its full import and call list:

```bash
head -20 "src/app/(protected)/meu-perfil/_components/EnderecoForm.tsx"
```

Then replace:

```
Old: import { ..., type ProfessionalAddressDTO, type CreateAddressBody } from '@/lib/api-client';
     import { professionalApi } from '@/lib/api-client';
New: import {
         createAddressAction,
         deleteAddressAction,
         getAddressesAction,
         patchAddressAction,
     } from '@/actions/profile';
     import type { CreateAddressBody, ProfessionalAddressDTO } from '@/api/profile';
```

Replace each `professionalApi.*` call:

- `professionalApi.getAddresses()` → `getAddressesAction()`
- `professionalApi.createAddress(body)` → `createAddressAction(body)`
- `professionalApi.patchAddress(id, body)` → `patchAddressAction(id, body)`
- `professionalApi.deleteAddress(id)` → `deleteAddressAction(id)`

- [ ] **Step 5: Migrate `ProfilePhotoModal.tsx`**

```
Old: import type { ProfessionalProfile } from '@/lib/api-client';
     import { professionalApi } from '@/lib/api-client';
New: import { patchProfileAction } from '@/actions/profile';
     import type { ProfessionalProfile } from '@/api/profile';
```

Replace `professionalApi.patchMyProfile(body)` → `patchProfileAction(body)`.

- [ ] **Step 6: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add \
  "src/app/(protected)/meu-perfil/_components/MeuPerfilContent.tsx" \
  "src/app/(protected)/meu-perfil/_components/PerfilTabs.tsx" \
  "src/app/(protected)/meu-perfil/_components/BiografiaForm.tsx" \
  "src/app/(protected)/meu-perfil/_components/DadosPessoaisForm.tsx" \
  "src/app/(protected)/meu-perfil/_components/EnderecoForm.tsx" \
  "src/app/(protected)/meu-perfil/_components/MeuPerfilSidebar.tsx" \
  "src/app/(protected)/meu-perfil/_components/ProfilePhotoModal.tsx"
git commit -m "refactor(meu-perfil): migra perfil e endereços para Server Actions + src/api/"
```

---

## Task 9: Migrate `meu-perfil` — metrics and review response

**Files:**

- Modify: `src/app/(protected)/meu-perfil/_components/MeuPerfilMetrics.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/AvaliacoesPendentesTable.tsx`
- Modify: `src/app/(protected)/meu-perfil/_components/ReviewResponseStep.tsx`
- Modify: `src/app/(protected)/meu-perfil/_hooks/useReviewResponseModal.ts`
- Modify: `src/app/(protected)/meu-perfil/_utils/review-response-steps.ts`

Note: `getPendingClientReviewsAction` and `sendAppointmentSignalAction` already exist in `src/actions/appointments.ts` from Phase 2.

- [ ] **Step 1: Migrate `MeuPerfilMetrics.tsx`**

```
Old: import { presenciaApi } from '@/lib/api-client';
New: import { getPresenciaMetricsAction } from '@/actions/presencia';
```

Replace the `queryFn` call. Read the file first:

```bash
grep -n "presenciaApi\|queryFn" "src/app/(protected)/meu-perfil/_components/MeuPerfilMetrics.tsx"
```

Replace `presenciaApi.getMetrics(params)` → `getPresenciaMetricsAction(params)`.

- [ ] **Step 2: Migrate `AvaliacoesPendentesTable.tsx`**

```
Old: import { professionalApi, type PendingClientReviewDTO } from '@/lib/api-client';
New: import { getPendingClientReviewsAction } from '@/actions/appointments';
     import type { PendingClientReviewDTO } from '@/api/appointments';
```

```
Old: queryFn: () => professionalApi.getPendingClientReviews(),
New: queryFn: () => getPendingClientReviewsAction(),
```

- [ ] **Step 3: Update type imports in `ReviewResponseStep.tsx` and `review-response-steps.ts`**

In `src/app/(protected)/meu-perfil/_components/ReviewResponseStep.tsx`:

```
Old: import type { ProfessionalSignalType } from '@/lib/api-client';
New: import type { ProfessionalSignalType } from '@/api/appointments';
```

In `src/app/(protected)/meu-perfil/_utils/review-response-steps.ts`:

```
Old: import type { ProfessionalSignalType } from '@/lib/api-client';
New: import type { ProfessionalSignalType } from '@/api/appointments';
```

- [ ] **Step 4: Migrate `useReviewResponseModal.ts`**

```
Old: import { professionalApi, type ProfessionalSignalType } from '@/lib/api-client';
New: import { sendAppointmentSignalAction } from '@/actions/appointments';
     import type { ProfessionalSignalType } from '@/api/appointments';
```

```
Old: await professionalApi.sendAppointmentSignal(appointmentId!, { signals: ... });
New: await sendAppointmentSignalAction(appointmentId!, { signals: ... });
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add \
  "src/app/(protected)/meu-perfil/_components/MeuPerfilMetrics.tsx" \
  "src/app/(protected)/meu-perfil/_components/AvaliacoesPendentesTable.tsx" \
  "src/app/(protected)/meu-perfil/_components/ReviewResponseStep.tsx" \
  "src/app/(protected)/meu-perfil/_hooks/useReviewResponseModal.ts" \
  "src/app/(protected)/meu-perfil/_utils/review-response-steps.ts"
git commit -m "refactor(meu-perfil): migra métricas e avaliações para Server Actions + src/api/"
```

---

## Task 10: Migrate `presencia` conversations and contacts

**Files:**

- Modify: `src/app/(protected)/presencia/_components/ChatWindow.tsx`
- Modify: `src/app/(protected)/presencia/_components/PresenciaContent.tsx`
- Modify: `src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx`
- Modify: `src/app/(protected)/presencia/_hooks/usePresenciaConversations.ts`
- Modify: `src/app/(protected)/presencia/_hooks/useChat.ts`

- [ ] **Step 1: Migrate `ChatWindow.tsx`**

```
Old: import type { ProfessionalContactDTO } from '@/lib/api-client';
New: import type { ProfessionalContactDTO } from '@/api/contacts';
```

- [ ] **Step 2: Migrate `PresenciaNewConversationModal.tsx`**

```
Old: import type { ProfessionalContactDTO } from '@/lib/api-client';
     import { professionalContactsApi } from '@/lib/api-client';
New: import { listContactsAction } from '@/actions/contacts';
     import type { ProfessionalContactDTO } from '@/api/contacts';
```

Find the `queryFn` that calls `professionalContactsApi.getContacts()` and replace:

```
Old: queryFn: () => professionalContactsApi.getContacts(),
New: queryFn: () => listContactsAction({}),
```

- [ ] **Step 3: Migrate `PresenciaContent.tsx`**

Read the file to see all api-client usages:

```bash
grep -n "from '@/lib/api-client'\|professionalContactsApi\|createProfessionalContact\|patchProfessionalContact" \
  "src/app/(protected)/presencia/_components/PresenciaContent.tsx"
```

Replace imports:

```
Old: import type { ProfessionalContactDTO, ProfessionalContactPatchBody } from '@/lib/api-client';
     import {
         createProfessionalContact,
         patchProfessionalContact,
         professionalContactsApi,
     } from '@/lib/api-client';
New: import {
         createContactAction,
         listContactsAction,
         patchContactAction,
     } from '@/actions/contacts';
     import type { ProfessionalContactDTO, ProfessionalContactPatchBody } from '@/api/contacts';
```

Replace call sites:

- `professionalContactsApi.getContacts()` → `listContactsAction({})`
- `createProfessionalContact(body)` → `createContactAction(body)`
- `patchProfessionalContact(id, body)` → `patchContactAction(id, body)`

- [ ] **Step 4: Migrate `usePresenciaConversations.ts`**

```typescript
// src/app/(protected)/presencia/_hooks/usePresenciaConversations.ts
'use client';

import { getConversationsAction } from '@/actions/conversations';
import { useQuery } from '@tanstack/react-query';

export function usePresenciaConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => getConversationsAction(),
        refetchInterval: 5000,
    });
}
```

- [ ] **Step 5: Migrate `useChat.ts`**

```typescript
// src/app/(protected)/presencia/_hooks/useChat.ts
import {
    getConversationAction,
    getConversationsAction,
    getMessagesAction,
    sendMessageAction,
    toggleAutoReplyAction,
} from '@/actions/conversations';
import type { SendMessageBody } from '@/api/conversations';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useConversations() {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: () => getConversationsAction(),
        refetchInterval: 5000,
    });
}

export function useChat(conversationId: string | null) {
    const queryClient = useQueryClient();

    const messagesQuery = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: () =>
            conversationId ? getMessagesAction(conversationId, { limit: 50 }) : Promise.resolve([]),
        enabled: !!conversationId,
        refetchInterval: 3000,
    });

    const conversationQuery = useQuery({
        queryKey: ['conversation', conversationId],
        queryFn: () =>
            conversationId ? getConversationAction(conversationId) : Promise.resolve(null),
        enabled: !!conversationId,
    });

    const toggleAutoReply = useMutation({
        mutationFn: () => {
            if (!conversationId) throw new Error('No conversation selected');
            return toggleAutoReplyAction(conversationId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    const sendMessage = useMutation({
        mutationFn: (content: string) => {
            if (!conversationId) throw new Error('No conversation selected');
            const body: SendMessageBody = { contentText: content, fromProfessional: true };
            return sendMessageAction(conversationId, body);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });

    return {
        messages: messagesQuery.data || [],
        isLoadingMessages: messagesQuery.isLoading,
        conversation: conversationQuery.data,
        isLoadingConversation: conversationQuery.isLoading,
        toggleAutoReply,
        sendMessage,
    };
}
```

- [ ] **Step 6: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add \
  "src/app/(protected)/presencia/_components/ChatWindow.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaContent.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx" \
  "src/app/(protected)/presencia/_hooks/usePresenciaConversations.ts" \
  "src/app/(protected)/presencia/_hooks/useChat.ts"
git commit -m "refactor(presencia): migra conversas e contatos para Server Actions + src/api/"
```

---

## Task 11: Restore WebSocket connectivity

**Files:**

- Create: `src/lib/presencia/ws-presencia.ts`
- Modify: `src/actions/auth.ts`
- Modify: `src/app/(protected)/presencia/_hooks/usePresenciaWebSocket.ts`

**Context:** The WebSocket handshake URL includes `?token=...` as a query param. The token is now in an httpOnly cookie. A Server Action exposes it exclusively for this purpose.

- [ ] **Step 1: Create `src/lib/presencia/ws-presencia.ts`**

```typescript
// src/lib/presencia/ws-presencia.ts
import { clientEnv } from '@/lib/config/env.client';

export interface PresenciaNewMessageEvent {
    event: 'new_message';
    data: {
        conversationId: string;
        messageId: string;
        sender: string;
        channel: string;
        contentText: string;
        createdAt: string;
    };
}

function getPresenciaWsBaseUrl(): string {
    const apiUrl = clientEnv.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api/v1';
    try {
        const u = new URL(apiUrl);
        const protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${protocol}//${u.host}`;
    } catch {
        return 'ws://localhost:3333';
    }
}

export function getPresenciaWsUrl(token: string, tenantId: string): string {
    const base = getPresenciaWsBaseUrl();
    const params = new URLSearchParams({ token, tenantId });
    return `${base}/ws/presencia?${params.toString()}`;
}

export function parsePresenciaMessage(data: string): PresenciaNewMessageEvent | null {
    try {
        const parsed: unknown = JSON.parse(data);
        if (
            typeof parsed === 'object' &&
            parsed !== null &&
            'event' in parsed &&
            (parsed as { event: unknown }).event === 'new_message'
        ) {
            return parsed as PresenciaNewMessageEvent;
        }
        return null;
    } catch {
        return null;
    }
}
```

- [ ] **Step 2: Add `getWsTokenAction` to `src/actions/auth.ts`**

Open `src/actions/auth.ts` and add this export at the end of the file:

```typescript
/** Returns the current Firebase idToken for WebSocket authentication only.
 *  The token is short-lived and already protected by httpOnly session cookies.
 */
export async function getWsTokenAction(): Promise<string | null> {
    const session = await getSession();
    return session?.token ?? null;
}
```

Also ensure `getSession` is imported (it should already be in `src/actions/auth.ts` — if not, add it to the import from `@/lib/auth/session`).

- [ ] **Step 3: Replace `usePresenciaWebSocket.ts`**

```typescript
// src/app/(protected)/presencia/_hooks/usePresenciaWebSocket.ts
'use client';

import { getWsTokenAction } from '@/actions/auth';
import { getPresenciaWsUrl, parsePresenciaMessage } from '@/lib/presencia/ws-presencia';
import { useAuth } from '@/lib/providers/AuthProvider';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

export function usePresenciaWebSocket(enabled: boolean = true) {
    const queryClient = useQueryClient();
    const { sessionInfo } = useAuth();
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const tokenRef = useRef<string | null>(null);

    useEffect(() => {
        if (!enabled || !sessionInfo?.currentTenantId) return;

        let cancelled = false;

        const connect = (token: string) => {
            if (cancelled) return;
            const url = getPresenciaWsUrl(token, sessionInfo.currentTenantId!);
            const ws = new WebSocket(url);
            wsRef.current = ws;

            ws.onopen = () => {
                if (!cancelled) setConnected(true);
            };
            ws.onclose = () => {
                if (cancelled) return;
                setConnected(false);
                wsRef.current = null;
                if (enabled && sessionInfo?.currentTenantId && tokenRef.current) {
                    reconnectTimeoutRef.current = setTimeout(
                        () => connect(tokenRef.current!),
                        3000,
                    );
                }
            };
            ws.onerror = () => {};
            ws.onmessage = event => {
                const payload = parsePresenciaMessage(event.data as string);
                if (payload?.event === 'new_message' && payload.data) {
                    const { conversationId } = payload.data;
                    queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
                    queryClient.invalidateQueries({ queryKey: ['conversations'] });
                }
            };
        };

        getWsTokenAction().then(token => {
            if (cancelled || !token) return;
            tokenRef.current = token;
            connect(token);
        });

        return () => {
            cancelled = true;
            tokenRef.current = null;
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = null;
            }
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            setConnected(false);
        };
    }, [enabled, sessionInfo?.currentTenantId, queryClient]);

    return { connected };
}
```

- [ ] **Step 4: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add \
  src/lib/presencia/ws-presencia.ts \
  src/actions/auth.ts \
  "src/app/(protected)/presencia/_hooks/usePresenciaWebSocket.ts"
git commit -m "feat(presencia): restaura WebSocket via getWsTokenAction e move ws-presencia para src/lib/presencia/"
```

---

## Task 12: Migrate `painel-presencia` domain

**Files:**

- Modify: `src/app/(protected)/painel-presencia/_hooks/useAssistantProfiles.ts`
- Modify: `src/app/(protected)/painel-presencia/_components/ProfileFormTabs.tsx`
- Modify: `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`
- Modify: `src/app/(protected)/painel-presencia/_utils/constants.ts`

- [ ] **Step 1: Migrate `useAssistantProfiles.ts`**

```
Old: import {
         assistantApi,
         type AssistantProfileDTO,
         type AssistantProfileListItem,
     } from '@/lib/api-client';
New: import {
         createProfileAction,
         deleteProfileAction,
         getAllProfilesAction,
         getDefaultProfileAction,
         getProfileAction,
         setDefaultProfileAction,
         updateProfileAction,
     } from '@/actions/assistant';
     import type { AssistantProfileDTO, AssistantProfileListItem } from '@/api/assistant';
```

Replace every `assistantApi.*` call:

- `assistantApi.getAllProfiles()` → `getAllProfilesAction()`
- `assistantApi.getDefaultProfile()` → `getDefaultProfileAction()`
- `assistantApi.getProfile(id)` → `getProfileAction(id)`
- `assistantApi.createProfile(id, profile)` → `createProfileAction(id, profile)`
- `assistantApi.updateProfile(id, profile)` → `updateProfileAction(id, profile)`
- `assistantApi.deleteProfile(id)` → `deleteProfileAction(id)`
- `assistantApi.setDefaultProfile(id)` → `setDefaultProfileAction(id)`

- [ ] **Step 2: Update type imports in `ProfileFormTabs.tsx`, `ProfileListSidebar.tsx`, `constants.ts`**

In `src/app/(protected)/painel-presencia/_components/ProfileFormTabs.tsx`:

```
Old: import type { AssistantProfileDTO } from '@/lib/api-client';
New: import type { AssistantProfileDTO } from '@/api/assistant';
```

In `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`:

```
Old: import type { AssistantProfileListItem } from '@/lib/api-client';
New: import type { AssistantProfileListItem } from '@/api/assistant';
```

In `src/app/(protected)/painel-presencia/_utils/constants.ts`:

```
Old: import type { AssistantProfileDTO } from '@/lib/api-client';
New: import type { AssistantProfileDTO } from '@/api/assistant';
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add \
  "src/app/(protected)/painel-presencia/_hooks/useAssistantProfiles.ts" \
  "src/app/(protected)/painel-presencia/_components/ProfileFormTabs.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx" \
  "src/app/(protected)/painel-presencia/_utils/constants.ts"
git commit -m "refactor(painel-presencia): migra perfis do assistente para Server Actions + src/api/"
```

---

## Task 13: Migrate `configuracoes/calendario` + `configuracoes/whatsapp`

**Files:**

- Modify: `src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx`
- Modify: `src/app/(protected)/configuracoes/calendario/_hooks/useCalendarioConnections.ts`
- Modify: `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx`
- Modify: `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx`
- Modify: `src/app/(protected)/configuracoes/whatsapp/_hooks/useWhatsAppConnections.ts`

- [ ] **Step 1: Migrate `CalendarioIntegrationBody.tsx`**

```
Old: import { googleCalendarApi } from '@/lib/api-client';
New: import { getCalendarAuthUrlAction } from '@/actions/google-calendar';
```

Replace `googleCalendarApi.getAuthUrl()` → `getCalendarAuthUrlAction()`.

- [ ] **Step 2: Migrate `useCalendarioConnections.ts`**

```
Old: import { googleCalendarApi } from '@/lib/api-client';
New: import { getCalendarConnectionsAction } from '@/actions/google-calendar';
     import type { GoogleCalendarConnection } from '@/api/google-calendar';
```

The hook's `mapConnectionToListItem` function parameter type changes:

```
Old: function mapConnectionToListItem(
         connection: import('@/lib/api-client').GoogleCalendarConnection,
     ): CalendarConnectionListItem {
New: function mapConnectionToListItem(
         connection: GoogleCalendarConnection,
     ): CalendarConnectionListItem {
```

```
Old: queryFn: () => googleCalendarApi.getConnections(),
New: queryFn: () => getCalendarConnectionsAction(),
```

- [ ] **Step 3: Update type imports in `WhatsAppConnectionsSidebar.tsx` and `WhatsAppDetailPanel.tsx`**

In both files:

```
Old: import type { WhatsAppConnectionListItem } from '@/lib/api-client';
New: import type { WhatsAppConnectionListItem } from '@/api/whatsapp';
```

- [ ] **Step 4: Migrate `useWhatsAppConnections.ts`**

```
Old: import { whatsappApi, type WhatsAppConnectionListItem } from '@/lib/api-client';
New: import {
         createWhatsAppConnectionAction,
         deleteWhatsAppConnectionAction,
         getWhatsAppConnectionsAction,
         patchWhatsAppConnectionAction,
         setDefaultWhatsAppConnectionAction,
     } from '@/actions/whatsapp';
     import type { WhatsAppConnectionListItem } from '@/api/whatsapp';
```

Replace every `whatsappApi.*` call:

- `whatsappApi.getConnections()` → `getWhatsAppConnectionsAction()`
- `whatsappApi.createConnection(body)` → `createWhatsAppConnectionAction(body)`
- `whatsappApi.patchConnection(id, body)` → `patchWhatsAppConnectionAction(id, body)`
- `whatsappApi.deleteConnection(id)` → `deleteWhatsAppConnectionAction(id)`
- `whatsappApi.setDefaultConnection(id)` → `setDefaultWhatsAppConnectionAction(id)`

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add \
  "src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx" \
  "src/app/(protected)/configuracoes/calendario/_hooks/useCalendarioConnections.ts" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_hooks/useWhatsAppConnections.ts"
git commit -m "refactor(configuracoes): migra Google Calendar e WhatsApp para Server Actions + src/api/"
```

---

## Task 14: Delete `src/lib/api-client/` + remove deprecated `getApiBaseUrl()`

**Files:**

- Delete: `src/lib/api-client/` (entire directory)
- Modify: `src/lib/config/env.client.ts`

- [ ] **Step 1: Verify zero remaining imports from api-client**

```bash
grep -rn "from '@/lib/api-client'" src/ --include="*.tsx" --include="*.ts"
```

Expected: **no output**. If any lines appear, return to the corresponding migration task and fix them first.

- [ ] **Step 2: Delete the directory**

```bash
rm -rf src/lib/api-client
```

- [ ] **Step 3: Remove deprecated `getApiBaseUrl()` from `env.client.ts`**

In `src/lib/config/env.client.ts`, remove these lines:

```typescript
/** @deprecated Será removido na Fase 4 junto com src/lib/api-client/ */
export function getApiBaseUrl(): string {
    return '/api/v1';
}
```

- [ ] **Step 4: Verify TypeScript — no remaining references**

```bash
npx tsc --noEmit
```

Expected: **zero errors**. The api-client directory is gone; any forgotten reference will surface here as an error.

- [ ] **Step 5: Commit**

```bash
git add src/lib/config/env.client.ts
git rm -r src/lib/api-client
git commit -m "refactor(api-client): deleta src/lib/api-client/ — totalmente substituído por src/api/ + src/actions/"
```

---

## Task 15: Final verification

- [ ] **Step 1: Full TypeScript check**

```bash
npx tsc --noEmit 2>&1
```

Expected: **zero errors**. Fix any remaining issue before proceeding.

- [ ] **Step 2: Verify no api-client references remain**

```bash
grep -rn "api-client\|apiClient\|professionalApi\|conversationApi\|assistantApi\|whatsappApi\|googleCalendarApi\|presenciaApi" src/ --include="*.tsx" --include="*.ts"
```

Expected: **no output** (all old client singleton names should be gone).

- [ ] **Step 3: Verify no px arbitrary values remain**

```bash
grep -rEn "\-\[[0-9]+(px)\]" src/ --include="*.tsx" --include="*.ts"
```

Expected: only `text-[10px]` and `-left-[23px]` (documented keep-as-is values).

- [ ] **Step 4: Final commit**

```bash
git commit --allow-empty -m "chore: Phase 3 complete — api-client removed, Zero Trust architecture complete"
```
