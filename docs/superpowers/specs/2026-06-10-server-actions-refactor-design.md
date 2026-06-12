# Design: Refatoração para Server Actions — Zero Trust + XSS Free

**Data:** 2026-06-10  
**Status:** Aguardando revisão  
**Escopo:** Migração total de `src/lib/api-client/` + Firebase client-side para arquitetura server-side com Server Actions, httpOnly cookies e Zero Trust.

---

## 1. Objetivos

- Eliminar tokens JWT e credenciais Firebase do browser (XSS free)
- Toda comunicação com a API backend via Server Actions (server-to-server)
- Zero Trust: cada Server Action verifica a sessão de forma independente
- Sem código duplicado: uma única camada HTTP (`src/api/`), uma única camada de orquestração (`src/actions/`)
- Renderização de componentes por role via claims do JWT no servidor
- Dev environment aponta para API local (Docker) via env var — sem stubs

---

## 2. Segurança

### 2.1 Prevenção de XSS

| Vetor                          | Mitigação                                                              |
| ------------------------------ | ---------------------------------------------------------------------- |
| JWT em `localStorage`          | Eliminado — token vive exclusivamente em cookie `HttpOnly`             |
| Firebase credentials no bundle | `FIREBASE_*` viram env vars server-only (sem `NEXT_PUBLIC_`)           |
| Firebase SDK no browser        | Removido do bundle — auth ocorre via Server Action                     |
| Inputs de usuário              | Validação Zod em toda entrada de Server Action (boundary de confiança) |
| Respostas da API               | Parseadas via tipos TypeScript + Zod antes de chegar ao client         |
| `dangerouslySetInnerHTML`      | Proibido sem sanitização explícita (regra de code review)              |
| Content Security Policy        | Configurado em `next.config.ts` com `headers()`                        |

### 2.2 Modelo Zero Trust

Nenhuma informação de autenticação é passada do cliente para o servidor como argumento. O cliente nunca prova sua identidade — o servidor lê o cookie `HttpOnly` independentemente em cada chamada.

```
❌ Proibido:  listContactsAction(tenantId, token)   ← cliente passa token
✅ Correto:   listContactsAction(params)             ← server lê cookie
```

Cada Server Action executa:

1. `getSession()` — lê e valida o cookie httpOnly
2. Valida input com Zod
3. Chama `src/api/` com token extraído do cookie
4. Retorna dados tipados (sem vazar estruturas internas)

### 2.3 Cookies

| Cookie             | Valor            | Flags                                             |
| ------------------ | ---------------- | ------------------------------------------------- |
| `presencia-auth`   | JWT do backend   | `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` |
| `presencia-tenant` | `tenantId` atual | `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` |

O cliente **nunca** acessa esses cookies via JavaScript. O `AuthProvider` recebe `{ user, tenants }` como retorno do login action — sem token.

---

## 3. Arquitetura

### 3.1 Fluxo de dados

```
Client Component (React Query)
  └── Server Action  src/actions/*.ts   ("use server")
        ├── getSession()               lê httpOnly cookie → claims
        ├── validação Zod do input
        └── src/api/*.ts               fetch server-to-server
              └── API Backend          (Docker local em dev / prod)
```

### 3.2 Estrutura de pastas

```
src/
├── app/                          ← frontend (App Router)
│   ├── (auth)/
│   │   └── login/
│   │       ├── _components/      ← exclusivo da rota
│   │       ├── _hooks/           ← exclusivo da rota
│   │       └── page.tsx
│   ├── (protected)/
│   │   ├── layout.tsx            ← Server Component: verifica sessão + role
│   │   ├── dashboard/
│   │   │   ├── _components/
│   │   │   ├── _hooks/
│   │   │   ├── _utils/
│   │   │   └── page.tsx
│   │   ├── agenda/
│   │   │   ├── _components/
│   │   │   ├── _hooks/
│   │   │   ├── _utils/
│   │   │   └── page.tsx
│   │   ├── contatos/
│   │   ├── servicos/
│   │   ├── expediente/
│   │   ├── presencia/
│   │   ├── painel-presencia/
│   │   ├── meu-perfil/
│   │   └── configuracoes/
│   └── not-found.tsx
│
├── actions/                      ← Server Actions ("use server")
│   ├── _client.ts                ← getSession() + buildHeaders()
│   ├── auth.ts                   ← login, logout, createSession, selectTenant
│   ├── appointments.ts
│   ├── contacts.ts
│   ├── services.ts
│   ├── stats.ts
│   ├── availability.ts
│   ├── profile.ts
│   ├── conversations.ts          ← lista/histórico (WS via cookie)
│   ├── whatsapp.ts
│   ├── google-calendar.ts
│   └── assistant.ts
│
├── api/                          ← HTTP server-to-server (sem "use server")
│   ├── _client.ts                ← fetch wrapper tipado + error handling
│   ├── auth.ts
│   ├── appointments.ts
│   ├── contacts.ts
│   ├── services.ts
│   ├── stats.ts
│   ├── availability.ts
│   ├── profile.ts
│   ├── conversations.ts
│   ├── whatsapp.ts
│   ├── google-calendar.ts
│   └── assistant.ts
│
└── lib/                          ← shared (sem lógica de rota específica)
    ├── auth/
    │   ├── session.ts            ← getSession(), setSession(), clearSession()
    │   ├── auth.types.ts         ← User, Session, MembershipRole
    │   └── auth.utils.ts
    ├── config/
    │   ├── env.server.ts         ← variáveis server-only (sem NEXT_PUBLIC_)
    │   ├── env.client.ts         ← mínimo necessário no client
    │   └── schema/               ← schemas Zod compartilhados
    ├── errors/
    │   ├── handler.ts
    │   └── messages.ts
    ├── providers/
    │   ├── AuthProvider.tsx      ← simplificado: sem Firebase, sem localStorage
    │   └── QueryProvider.tsx
    └── ui/                       ← componentes compartilhados
```

---

## 4. Autenticação

### 4.1 Firebase server-side

Firebase Client SDK é removido do bundle. A autenticação ocorre via **Firebase Auth REST API** chamada a partir de um Server Action.

```
Login:
  Client: loginAction(email, password)
    → Firebase REST: POST /accounts:signInWithPassword?key=FIREBASE_API_KEY
    → idToken (curta duração, ~1h)
    → POST /auth/session com Bearer idToken  ← backend API troca por JWT próprio
    → cookies().set("presencia-auth", JWT, { httpOnly, secure, sameSite: "strict" })
    → cookies().set("presencia-tenant", tenantId, { httpOnly, secure })
    → return { user, tenants }  ← sem token

Logout:
  Client: logoutAction()
    → cookies().delete("presencia-auth")
    → cookies().delete("presencia-tenant")
    → redirect("/login")

Trocar tenant:
  Client: selectTenantAction(tenantId)
    → verifica que tenantId está nos claims do JWT
    → cookies().set("presencia-tenant", tenantId, ...)
```

### 4.2 `getSession()` — helper central

```ts
// src/lib/auth/session.ts
export async function getSession(): Promise<Session | null> {
    const token = (await cookies()).get('presencia-auth')?.value;
    if (!token) return null;
    // decode claims do JWT (sem verificação criptográfica — o backend já validou)
    // ou: verificar com Firebase Admin SDK se necessário
    return decodeSessionFromJwt(token);
}

export async function requireSession(): Promise<Session> {
    const session = await getSession();
    if (!session) throw new Error('Unauthorized');
    return session;
}
```

### 4.3 Variáveis de ambiente

```bash
# server-only (sem NEXT_PUBLIC_)
FIREBASE_API_KEY=
FIREBASE_PROJECT_ID=
API_BASE_URL=http://localhost:3001  # dev (Docker)
# API_BASE_URL=https://api.presencia.com  # prod
```

Nenhuma variável `NEXT_PUBLIC_FIREBASE_*` no client.

---

## 5. Camada `src/api/`

Fetch wrapper tipado. Roda exclusivamente no servidor (importado apenas por `src/actions/`).

```ts
// src/api/_client.ts
export async function apiGet<T>(path: string, headers: Record<string, string>): Promise<T>;
export async function apiPost<T>(
    path: string,
    body: unknown,
    headers: Record<string, string>,
): Promise<T>;
export async function apiPatch<T>(
    path: string,
    body: unknown,
    headers: Record<string, string>,
): Promise<T>;
export async function apiDelete(path: string, headers: Record<string, string>): Promise<void>;
```

Headers são sempre passados explicitamente — sem singleton com estado global. Sem `apiClient.setAuthTokenGetter()` ou `apiClient.setTenantIdGetter()`.

---

## 6. Camada `src/actions/`

Cada action: (1) lê sessão, (2) valida input, (3) chama `src/api/`, (4) retorna dados tipados.

```ts
// src/actions/contacts.ts
'use server';

import { requireSession } from '@/lib/auth/session';
import { buildHeaders } from './_client';
import { contactsApi } from '@/api/contacts';
import { z } from 'zod/v4';

const listParamsSchema = z.object({
    search: z.string().optional(),
    stage: z.enum(['new', 'engaged', 'customer', 'loyal', 'inactive']).optional(),
});

export async function listContactsAction(params: unknown) {
    const session = await requireSession();
    const validated = listParamsSchema.parse(params);
    return contactsApi.list(validated, buildHeaders(session));
}
```

### `_client.ts` — helper de headers

```ts
// src/actions/_client.ts
import { requireSession } from '@/lib/auth/session';

export function buildHeaders(session: Session) {
    return {
        Authorization: `Bearer ${session.token}`,
        'x-tenant-id': session.currentTenantId,
        'Content-Type': 'application/json',
    };
}
```

---

## 7. WebSocket (Presencia)

WebSocket não passa por Server Actions. O browser abre a conexão diretamente, autenticando via cookie `presencia-auth` na handshake HTTP Upgrade.

```
Client: new WebSocket("wss://api.presencia.com/ws/presence")
  → browser envia cookies automaticamente (mesmo domínio, SameSite=Strict)
  → backend valida cookie presencia-auth na handshake
```

**Issue aberta para o backend:** confirmar suporte a autenticação via cookie na handshake WebSocket (sem query param `?token=`).

---

## 8. Renderização por Role (claim chain)

O `(protected)/layout.tsx` passa a ser um **Server Component**. Lê claims do JWT e renderiza o shell correto sem loading state.

```tsx
// src/app/(protected)/layout.tsx  (Server Component)
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function ProtectedLayout({ children }) {
    const session = await getSession();
    if (!session) redirect('/login');

    return (
        <div>
            <Sidebar role={session.role} />
            {children}
        </div>
    );
}
```

Fim do `useAuth()` para controle de acesso. Claims lidos no servidor, uma vez, na borda da rota protegida.

---

## 9. `AuthProvider` simplificado

`AuthProvider` passa a ter uma responsabilidade única: **carregar e disponibilizar** `{ user, tenants }` para Client Components que precisam exibir nome, avatar, lista de tenants.

- Não gerencia token
- Não subscreve Firebase
- Hidrata via `getSessionInfoAction()` no mount (uma chamada, retorna user + tenants sem token)
- `DevAccessModal` e `applyDevRole` **removidos** — substituídos por login real contra API Docker local

---

## 10. O que é deletado

| Caminho                             | Motivo                                      |
| ----------------------------------- | ------------------------------------------- |
| `src/lib/api-client/`               | Substituído por `src/api/` + `src/actions/` |
| `src/lib/firebase/`                 | Firebase Client SDK removido do browser     |
| `src/lib/auth/auth.storage.ts`      | localStorage para token eliminado           |
| `src/lib/dev/DevAccessModal.tsx`    | Dev usa login real contra Docker            |
| `src/lib/dev/dev-session.ts`        | Stubs removidos                             |
| `NEXT_PUBLIC_FIREBASE_*`            | Viram vars server-only `FIREBASE_*`         |
| `onAuthStateChanged` (AuthProvider) | Substituído por cookie + Server Action      |

---

## 11. Fases de implementação

### Fase 1 — Autenticação (fundação)

- `src/lib/auth/session.ts` (getSession, requireSession, setSession)
- `src/actions/auth.ts` (loginAction, logoutAction, selectTenantAction)
- `src/api/_client.ts` (fetch wrapper)
- Migração do `AuthProvider` (remove Firebase, remove localStorage)
- Migração do `(protected)/layout.tsx` para Server Component
- Deletar `src/lib/firebase/`, `src/lib/auth/auth.storage.ts`

### Fase 2 — Domínios core

- `src/api/` + `src/actions/` para: contacts, appointments, services, stats
- Migrar hooks: `useProfessionalContacts`, `useAgendaDay`, `useUpcomingAppointments`, `useRecentAppointments`, `useProfessionalAppointmentStats`, `useAutomationActivity`, `useServices`

### Fase 3 — Domínios restantes

- `src/api/` + `src/actions/` para: availability, profile, conversations, whatsapp, google-calendar, assistant
- Migrar hooks restantes

### Fase 4 — Limpeza

- Deletar `src/lib/api-client/` completo
- Deletar `src/lib/dev/`
- Remover variáveis `NEXT_PUBLIC_FIREBASE_*`
- Atualizar `next.config.ts` com Content Security Policy
- Validar que nenhum `import` aponta para código deletado

---

## 12. Issue: WebSocket auth via cookie (backend)

**Título:** `feat(ws): autenticação via cookie httpOnly na handshake WebSocket`

**Contexto:** O frontend está migrando para httpOnly cookies. O token JWT não estará mais disponível no JavaScript do browser. A conexão WebSocket precisa autenticar via cookie `presencia-auth` enviado automaticamente pelo browser na handshake HTTP Upgrade.

**Critério de aceitação:** O backend aceita o cookie `presencia-auth` como mecanismo de autenticação na rota WebSocket, sem necessidade de query param `?token=`.
