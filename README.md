# AgendaFlow – Gestor de Audiência

**Projeto interno.** Código e documentação são de uso restrito a colaboradores da empresa. Não divulgar fora do ambiente corporativo.

---

## Sobre o projeto

O **AgendaFlow** é o frontend web do sistema de gestão de atendimento. Permite ao profissional gerenciar agenda, contatos, serviços, expediente, integrações (calendário, WhatsApp) e o painel de presença (atendimento em tempo real).

- **Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Firebase (auth), TanStack Query.
- **Repositório:** monorepo com apenas o app web nesta raiz; a API é um projeto separado.

---

## Requisitos

- **Node.js** 22 (recomendado via `nvm` ou instalador oficial)
- **npm** 10+

---

## Desenvolvimento local

### 1. Clonar e instalar

```bash
git clone <url-do-repositorio-interno> web-agendaflow
cd web-agendaflow
npm ci
```

### 2. Variáveis de ambiente

Copie o exemplo e preencha com os valores do ambiente de desenvolvimento (obtenha com a equipe ou no 1Password/cofre interno):

```bash
cp .env.example .env.local
```

Edite `.env.local`. As principais variáveis:


| Variável                  | Uso                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`      | URL base da API (ex.:`http://localhost:3333/api/v1` ou tunnel ngrok) |
| `NEXT_PUBLIC_FIREBASE_*`   | Projeto Firebase (autenticação)                                    |
| `NEXT_PUBLIC_CLOUDINARY_*` | Upload de imagens (serviços, foto de perfil)                        |
| `NEXT_PUBLIC_META_APP_ID`  | WhatsApp Embedded Signup (opcional)                                  |

Detalhes e variáveis opcionais estão em `.env.example`. **Nunca commitar `.env.local`.**

### 3. Subir o app

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). A tela de login usa Firebase; é necessário que a API de backend esteja rodando e acessível na URL configurada em `NEXT_PUBLIC_API_URL`.

---

## Scripts disponíveis


| Comando         | Descrição                                 |
| ----------------- | --------------------------------------------- |
| `npm run dev`   | Servidor de desenvolvimento (hot reload)    |
| `npm run build` | Build de produção                         |
| `npm run start` | Servidor de produção (rodar após`build`) |
| `npm run lint`  | Verificação ESLint                        |

---

## Estrutura do projeto (resumo)

```
src/
├── app/                    # App Router (Next.js)
│   ├── (auth)/             # Rotas públicas (ex.: login)
│   ├── (protected)/        # Rotas autenticadas (dashboard, agenda, presença, etc.)
│   ├── api/                # API routes (ex.: proxy Cloudinary delete)
│   ├── layout.tsx
│   └── page.tsx
├── lib/                    # Clientes, env, auth, providers, UI base
│   ├── api-client/         # Cliente HTTP e módulos por domínio
│   ├── env.ts              # Validação de variáveis de ambiente (Zod)
│   ├── providers/          # AuthProvider, QueryProvider
│   └── ui/                 # Componentes de UI compartilhados
└── ...
```

A autenticação é feita via Firebase; o layout `(protected)` redireciona para `/login` quando não houver sessão ou tenant.

---

## Deploy

O deploy de produção é feito em **VPS (OVH Cloud)** via pipeline de CD. Configuração de ambiente e secrets ficam no repositório (GitHub Actions) e no servidor; documentação operacional com a equipe de infra/DevOps.

---

## Dúvidas e suporte

- **Configuração de ambiente (env, API, Firebase, Cloudinary):** contate a equipe de desenvolvimento ou consulte o cofre de secrets interno.
- **Acesso ao repositório:** apenas funcionários com permissão; em caso de necessidade, falar com o responsável pelo repositório.

---

*Documento de uso interno. Última atualização em relação à estrutura e scripts do projeto.*
