# Phase 4 — Hardcoded Colors Refactor + Rebranding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** (1) Replace all raw color scales with semantic design tokens from `theme.css`; (2) Replace all `agendaflow` references with `presencia` across source files, config, and docs.

**Architecture:** All semantic tokens live in `src/app/theme.css` (`:root` CSS variables + `@theme` Tailwind v4 mappings). Changes are purely cosmetic — no logic, types, or API calls touched. Each task targets a well-defined color category with grep-verifiable before/after states. The rebranding task (Task 8) is a global text substitution with no functional side-effects — Cloudinary folder paths are intentionally excluded.

**Tech Stack:** Tailwind CSS v4, Next.js 15 App Router. No test runner — verification is `npx tsc --noEmit` + grep.

---

## File Map

| File                                                                                                                       | Changes                                                                       |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/app/theme.css`                                                                                                        | Add `--avatar-1..6` tokens in `:root` + `--color-avatar-1..6` in `@theme`     |
| `src/app/(protected)/contatos/_components/ContactCard.tsx`                                                                 | Avatar colors, bg-white, border-gray-200, text-white on avatar, text-gray-600 |
| 15 files with `bg-primary-gradient` buttons                                                                                | `text-white` → `text-primary-foreground`                                      |
| 7 files with structural surfaces                                                                                           | `bg-white` → `bg-card`                                                        |
| `ContatosFilters.tsx`, `ServicosFilters.tsx`, `DayRowCard.tsx`                                                             | `bg-white` + `border-gray-300` + `placeholder-gray-400`                       |
| `PresenciaEmptyState.tsx`, `PresenciaNewConversationModal.tsx`, `WhatsAppConnectionsSidebar.tsx`, `ProfileListSidebar.tsx` | `text-gray-*` → `text-muted-foreground`                                       |
| `LoginForm.tsx`, `SetupPasswordForm.tsx`                                                                                   | `bg-white/30` → `bg-primary-foreground/30`                                    |
| `NotificationToggle.tsx`, `ExpedienteContent.tsx`                                                                          | `bg-white` (toggle thumb) → `bg-primary-foreground`                           |
| `ConfiguracoesSidebar.tsx`                                                                                                 | `text-purple-600` → `text-info`                                               |

---

## Task 1: Add avatar color tokens to `theme.css`

**Files:**

- Modify: `src/app/theme.css`

This task is a prerequisite for Task 2. `bg-avatar-N` Tailwind classes won't work until these tokens exist in `@theme`.

- [ ] **Step 1: Add `--avatar-1..6` to `:root` in `theme.css`**

In `src/app/theme.css`, after the `/* Supplementary */` block (after line `--chat-bubble-sent-foreground`), add:

```css
/* Avatar palette */
--avatar-1: hsl(271 81% 56%);
--avatar-2: hsl(217 91% 60%);
--avatar-3: hsl(142 72% 33%);
--avatar-4: var(--accent);
--avatar-5: hsl(330 81% 60%);
--avatar-6: hsl(239 84% 67%);
```

- [ ] **Step 2: Register `--color-avatar-1..6` in `@theme`**

In the `@theme` block (after `--color-chat-bubble-sent-foreground`), add:

```css
--color-avatar-1: var(--avatar-1);
--color-avatar-2: var(--avatar-2);
--color-avatar-3: var(--avatar-3);
--color-avatar-4: var(--avatar-4);
--color-avatar-5: var(--avatar-5);
--color-avatar-6: var(--avatar-6);
```

- [ ] **Step 3: Verify TypeScript is clean**

```bash
npx tsc --noEmit
```

Expected: no output (zero errors).

- [ ] **Step 4: Commit**

```bash
git add src/app/theme.css
git commit -m "feat(theme): adiciona tokens de cores para avatares de contato"
```

---

## Task 2: `ContactCard.tsx` — full cleanup (Categories B, F, G + avatar text)

**Files:**

- Modify: `src/app/(protected)/contatos/_components/ContactCard.tsx`

All changes in this file across four categories, consolidated to avoid re-reading.

- [ ] **Step 1: Update `AVATAR_COLORS` array (Category G)**

Find the `getAvatarColor` function (around line 43). Current array:

```tsx
const colors = [
    'bg-purple-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-accent',
    'bg-pink-500',
    'bg-indigo-500',
];
```

Replace with:

```tsx
const colors = [
    'bg-avatar-1',
    'bg-avatar-2',
    'bg-avatar-3',
    'bg-avatar-4',
    'bg-avatar-5',
    'bg-avatar-6',
];
```

- [ ] **Step 2: Fix card container (Category B + D)**

Find the line (around 107):

```tsx
<div className="relative rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
```

Replace with:

```tsx
<div className="relative rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
```

- [ ] **Step 3: Fix avatar text color (Category A — avatar variant)**

Find the line (around 164) with `text-white` on the avatar initials div:

```tsx
className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${getAvatarColor(contact.name)} text-lg font-semibold text-white`}
```

Replace `text-white` with `text-primary-foreground`:

```tsx
className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${getAvatarColor(contact.name)} text-lg font-semibold text-primary-foreground`}
```

- [ ] **Step 4: Fix secondary text (Category F)**

Find both occurrences of `text-gray-600` (around lines 178, 184):

```tsx
<div className="flex items-center gap-2 text-sm text-gray-600">
```

Replace both with:

```tsx
<div className="flex items-center gap-2 text-sm text-muted-foreground">
```

- [ ] **Step 5: Verify**

```bash
npx tsc --noEmit
grep -n "bg-purple-500\|bg-blue-500\|bg-green-500\|bg-pink-500\|bg-indigo-500\|bg-white\|border-gray-\|text-gray-\|text-white" \
  "src/app/(protected)/contatos/_components/ContactCard.tsx"
```

Expected: TypeScript clean, grep returns no output.

- [ ] **Step 6: Commit**

```bash
git add "src/app/(protected)/contatos/_components/ContactCard.tsx"
git commit -m "refactor(contatos): substitui cores hardcoded por tokens semânticos em ContactCard"
```

---

## Task 3: Category A — `text-white` → `text-primary-foreground` on gradient buttons

**Files:** 15 files — all elements that have both `bg-primary-gradient` and `text-white`.

The change is always: replace `text-white` with `text-primary-foreground` on elements that also carry `bg-primary-gradient`. Read each file before editing to confirm context.

- [ ] **Step 1: Edit all 15 files**

For each file below, find the exact `className` string shown and apply the replacement. Use the Edit tool once per file.

**`src/app/(protected)/configuracoes/calendario/_components/CalendarioDetailPanel.tsx` (line ~45):**

- Old: `bg-primary-gradient rounded-lg px-6 py-2.5 text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient rounded-lg px-6 py-2.5 text-primary-foreground shadow-sm hover:opacity-90`

**`src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx` (line ~50):**

- Old: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90`
- New: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90`

**`src/app/(protected)/configuracoes/calendario/_components/CalendarioSidebar.tsx` (lines ~37 and ~79, two occurrences):**

- Old: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`
- Old: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`

**`src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx` (lines ~54 and ~131):**

- Old: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`
- Old: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`

**`src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx` (lines ~82, ~171, ~180, three occurrences):**

- Old: `bg-primary-gradient rounded-lg px-6 py-2.5 text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient rounded-lg px-6 py-2.5 text-primary-foreground shadow-sm hover:opacity-90`
- Old (×2): `bg-primary-gradient text-white hover:opacity-90`
- New (×2): `bg-primary-gradient text-primary-foreground hover:opacity-90`

**`src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppEmbeddedSignupStep.tsx` (line ~155):**

- Old: `bg-primary-gradient text-white hover:opacity-90`
- New: `bg-primary-gradient text-primary-foreground hover:opacity-90`

**`src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppIntegrationBody.tsx` (line ~50):**

- Old: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90`
- New: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90`

**`src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppMethodChoice.tsx` (line ~79):**

- Old: `bg-primary-gradient text-white hover:opacity-90 disabled:opacity-50`
- New: `bg-primary-gradient text-primary-foreground hover:opacity-90 disabled:opacity-50`

**`src/app/(protected)/contatos/_components/ContatosHeader.tsx` (line ~28):**

- Old: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:opacity-90`
- New: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-colors hover:opacity-90`

**`src/app/(protected)/expediente/_components/ExpedienteHeader.tsx` (line ~31):**

- Old: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:opacity-90 disabled:opacity-50`
- New: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-colors hover:opacity-90 disabled:opacity-50`

**`src/app/(protected)/painel-presencia/_components/PainelPresenciaContent.tsx` (lines ~54 and ~79, two occurrences):**

- Old: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-white hover:opacity-90`
- New: `bg-primary-gradient rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90`

**`src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx` (lines ~54 and ~136):**

- Old: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`
- Old: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90`
- New: `bg-primary-gradient mb-6 w-full rounded-lg px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90`

**`src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx` (line ~38):**

- Old: `bg-primary-gradient inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:opacity-90`
- New: `bg-primary-gradient inline-flex items-center gap-2 rounded-lg px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:opacity-90`

**`src/app/(protected)/presencia/_components/PresenciaSidebar.tsx` (line ~86):**

- Old: `bg-primary-gradient rounded-full p-1.5 text-white transition-opacity hover:opacity-90`
- New: `bg-primary-gradient rounded-full p-1.5 text-primary-foreground transition-opacity hover:opacity-90`

**`src/app/(protected)/servicos/_components/ServicosHeader.tsx` (line ~29):**

- Old: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:opacity-90`
- New: `bg-primary-gradient flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-sm transition-colors hover:opacity-90`

- [ ] **Step 2: Verify**

```bash
npx tsc --noEmit

# Should return only ProfilePhotoModal (intentional bg-black/60 text-white — NOT in scope)
grep -rn "bg-primary-gradient.*text-white\|text-white.*bg-primary-gradient" src/app/ --include="*.tsx"
```

Expected: TypeScript clean. Grep returns no output (or only `ProfilePhotoModal.tsx` if `text-white` appears near `bg-black/60` there — that's out of scope).

- [ ] **Step 3: Commit**

```bash
git add \
  "src/app/(protected)/configuracoes/calendario/_components/CalendarioDetailPanel.tsx" \
  "src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx" \
  "src/app/(protected)/configuracoes/calendario/_components/CalendarioSidebar.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppEmbeddedSignupStep.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppIntegrationBody.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppMethodChoice.tsx" \
  "src/app/(protected)/contatos/_components/ContatosHeader.tsx" \
  "src/app/(protected)/expediente/_components/ExpedienteHeader.tsx" \
  "src/app/(protected)/painel-presencia/_components/PainelPresenciaContent.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaSidebar.tsx" \
  "src/app/(protected)/servicos/_components/ServicosHeader.tsx"
git commit -m "refactor(ui): substitui text-white por text-primary-foreground em botões com gradiente"
```

---

## Task 4: Category B — `bg-white` → `bg-card` on structural surfaces

**Files:** 7 files with white backgrounds on panels, modals, sidebars, and skeletons.

Also includes the one `border-gray-100` in `PresenciaNewConversationModal.tsx` (Category D, same file).

- [ ] **Step 1: `WhatsAppConnectionsSidebar.tsx` — mobile header panel**

Find (line ~43):

```tsx
<div className="border-border-light flex shrink-0 flex-col border-b bg-white md:hidden">
```

Replace with:

```tsx
<div className="border-border-light flex shrink-0 flex-col border-b bg-card md:hidden">
```

- [ ] **Step 2: `ContatosSkeleton.tsx` — skeleton card**

Find (line ~13):

```tsx
<div key={i} className="border-border-light rounded-xl border bg-white p-6">
```

Replace with:

```tsx
<div key={i} className="border-border-light rounded-xl border bg-card p-6">
```

- [ ] **Step 3: `PresenciaNewConversationModal.tsx` — modal container + divider border**

Find (line ~60):

```tsx
<div className="border-border-light relative flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border bg-white shadow-xl">
```

Replace with:

```tsx
<div className="border-border-light relative flex max-h-[85vh] w-full max-w-md flex-col rounded-xl border bg-card shadow-xl">
```

Find (line ~61):

```tsx
<div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
```

Replace with:

```tsx
<div className="flex items-center justify-between border-b border-border-light px-4 py-3">
```

- [ ] **Step 4: `PresenciaSidebar.tsx` — sidebar panels (empty + loaded states)**

Find the empty state div (line ~69):

```tsx
<div className="border-border-light flex h-full w-80 flex-col items-center justify-center border-r bg-white p-4">
```

Replace with:

```tsx
<div className="border-border-light flex h-full w-80 flex-col items-center justify-center border-r bg-card p-4">
```

Find the loaded state div (line ~79):

```tsx
<div className="border-border-light flex h-full w-80 flex-col border-r bg-white">
```

Replace with:

```tsx
<div className="border-border-light flex h-full w-80 flex-col border-r bg-card">
```

- [ ] **Step 5: `PresenciaSkeleton.tsx` — skeleton sidebar**

Find (line ~12):

```tsx
<div className="border-border-light flex h-full w-80 flex-col border-r bg-white">
```

Replace with:

```tsx
<div className="border-border-light flex h-full w-80 flex-col border-r bg-card">
```

- [ ] **Step 6: `PainelPresenciaSkeleton.tsx` — skeleton header**

Find (line ~12):

```tsx
<div className="border-border-light border-b bg-white px-8 py-6">
```

Replace with:

```tsx
<div className="border-border-light border-b bg-card px-8 py-6">
```

- [ ] **Step 7: `ProfileListSidebar.tsx` — mobile header panel**

Find (line ~37):

```tsx
<div className="border-border-light flex shrink-0 flex-col border-b bg-white md:hidden">
```

Replace with:

```tsx
<div className="border-border-light flex shrink-0 flex-col border-b bg-card md:hidden">
```

- [ ] **Step 8: Verify**

```bash
npx tsc --noEmit
grep -n "bg-white" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/contatos/_components/ContatosSkeleton.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaSidebar.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaSkeleton.tsx" \
  "src/app/(protected)/painel-presencia/_components/PainelPresenciaSkeleton.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx"
```

Expected: TypeScript clean, grep returns no output.

- [ ] **Step 9: Commit**

```bash
git add \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/contatos/_components/ContatosSkeleton.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaSidebar.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaSkeleton.tsx" \
  "src/app/(protected)/painel-presencia/_components/PainelPresenciaSkeleton.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx"
git commit -m "refactor(ui): substitui bg-white por bg-card em superfícies estruturais"
```

---

## Task 5: Categories C + D + E — filter inputs and dropdowns

**Files:** `ContatosFilters.tsx`, `ServicosFilters.tsx`, `DayRowCard.tsx`

Three changes per input: `bg-white` → `bg-card`, `border-gray-300` → `border-border`, `placeholder-gray-400` → `placeholder:text-muted-foreground`.

Note: `placeholder-gray-400` is Tailwind v3 syntax — it produces no CSS in v4. The correct v4 form is the variant `placeholder:text-{color}`.

- [ ] **Step 1: `ContatosFilters.tsx` — search input (line ~49)**

Find:

```
border border-gray-300 bg-white px-10 py-2.5 text-sm placeholder-gray-400
```

Replace with:

```
border border-border bg-card px-10 py-2.5 text-sm placeholder:text-muted-foreground
```

- [ ] **Step 2: `ContatosFilters.tsx` — stage filter dropdown trigger (line ~54)**

Find:

```
min-w-45 rounded-lg border border-gray-300 bg-white px-4
```

Replace with:

```
min-w-45 rounded-lg border border-border bg-card px-4
```

- [ ] **Step 3: `ContatosFilters.tsx` — search input #2 / name filter (line ~69)**

Find:

```
border border-gray-300 bg-white px-4 py-2.5 text-sm placeholder-gray-400
```

Replace with:

```
border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground
```

- [ ] **Step 4: `ServicosFilters.tsx` — search input (line ~46)**

Find:

```
border border-gray-300 bg-white px-10 py-2.5 text-sm placeholder-gray-400
```

Replace with:

```
border border-border bg-card px-10 py-2.5 text-sm placeholder:text-muted-foreground
```

- [ ] **Step 5: `ServicosFilters.tsx` — category filter dropdown trigger (line ~51)**

Find:

```
min-w-45 rounded-lg border border-gray-300 bg-white px-4
```

Replace with:

```
min-w-45 rounded-lg border border-border bg-card px-4
```

- [ ] **Step 6: `DayRowCard.tsx` — time slot dropdown trigger (line ~63)**

Find:

```
min-w-30 rounded-lg border border-gray-300 bg-white px-4
```

Replace with:

```
min-w-30 rounded-lg border border-border bg-card px-4
```

- [ ] **Step 7: Verify**

```bash
npx tsc --noEmit
grep -n "border-gray-300\|bg-white\|placeholder-gray" \
  "src/app/(protected)/contatos/_components/ContatosFilters.tsx" \
  "src/app/(protected)/servicos/_components/ServicosFilters.tsx" \
  "src/app/(protected)/expediente/_components/DayRowCard.tsx"
```

Expected: TypeScript clean, grep returns no output.

- [ ] **Step 8: Commit**

```bash
git add \
  "src/app/(protected)/contatos/_components/ContatosFilters.tsx" \
  "src/app/(protected)/servicos/_components/ServicosFilters.tsx" \
  "src/app/(protected)/expediente/_components/DayRowCard.tsx"
git commit -m "refactor(ui): substitui cores hardcoded por tokens semânticos em inputs de filtro"
```

---

## Task 6: Category F — `text-gray-*` → `text-muted-foreground` (remaining files)

**Files:** 4 files — secondary/muted text in components.

- [ ] **Step 1: `PresenciaEmptyState.tsx` — empty state description (line ~32)**

Find:

```tsx
<p className="mb-8 max-w-xs text-sm leading-relaxed text-gray-500">
```

Replace with:

```tsx
<p className="mb-8 max-w-xs text-sm leading-relaxed text-muted-foreground">
```

- [ ] **Step 2: `PresenciaNewConversationModal.tsx` — contact phone hint (line ~112)**

Find:

```tsx
<span className="block truncate text-xs text-gray-400">
```

Replace with:

```tsx
<span className="block truncate text-xs text-muted-foreground">
```

- [ ] **Step 3: `WhatsAppConnectionsSidebar.tsx` — delete icon buttons (lines ~109 and ~186, two occurrences)**

Find (both occurrences of):

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1 text-gray-500';
```

Replace with:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1 text-muted-foreground';
```

And:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1.5 text-gray-500';
```

Replace with:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1.5 text-muted-foreground';
```

- [ ] **Step 4: `ProfileListSidebar.tsx` — delete icon buttons (lines ~106 and ~187, two occurrences)**

Find (both occurrences of):

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1 text-gray-500';
```

Replace with:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1 text-muted-foreground';
```

And:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1.5 text-gray-500';
```

Replace with:

```tsx
className = 'hover:bg-destructive/10 hover:text-destructive rounded p-1.5 text-muted-foreground';
```

- [ ] **Step 5: Verify**

```bash
npx tsc --noEmit
grep -n "text-gray-" \
  "src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx"
```

Expected: TypeScript clean, grep returns no output.

- [ ] **Step 6: Commit**

```bash
git add \
  "src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx" \
  "src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx" \
  "src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx" \
  "src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx"
git commit -m "refactor(ui): substitui text-gray-* por text-muted-foreground em textos secundários"
```

---

## Task 7: Categories I + J + K — login shimmer, toggle thumbs, purple icon

**Files:** `LoginForm.tsx`, `SetupPasswordForm.tsx`, `NotificationToggle.tsx`, `ExpedienteContent.tsx`, `ConfiguracoesSidebar.tsx`

- [ ] **Step 1: `LoginForm.tsx` — skeleton shimmer on dark gradient (Category I, line ~153)**

Find:

```tsx
<Skeleton className="h-5 w-20 rounded bg-white/30" />
```

Replace with:

```tsx
<Skeleton className="bg-primary-foreground/30 h-5 w-20 rounded" />
```

- [ ] **Step 2: `SetupPasswordForm.tsx` — same skeleton shimmer (Category I, line ~156)**

Find:

```tsx
<Skeleton className="h-5 w-20 rounded bg-white/30" />
```

Replace with:

```tsx
<Skeleton className="bg-primary-foreground/30 h-5 w-20 rounded" />
```

- [ ] **Step 3: `NotificationToggle.tsx` — toggle thumb (Category J, line ~33)**

Find:

```tsx
className =
    'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition';
```

Replace with:

```tsx
className =
    'pointer-events-none inline-block h-5 w-5 rounded-full bg-primary-foreground shadow ring-0 transition';
```

- [ ] **Step 4: `ExpedienteContent.tsx` — toggle thumb (Category J, line ~83)**

Find:

```tsx
className =
    'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition';
```

Replace with:

```tsx
className =
    'pointer-events-none inline-block h-5 w-5 rounded-full bg-primary-foreground shadow ring-0 transition';
```

- [ ] **Step 5: `ConfiguracoesSidebar.tsx` — Bell icon accent (Category K, line ~31)**

Find:

```tsx
icon: <Bell className="h-5 w-5 text-purple-600" />,
```

Replace with:

```tsx
icon: <Bell className="h-5 w-5 text-info" />,
```

- [ ] **Step 6: Verify**

```bash
npx tsc --noEmit
grep -n "bg-white/30\|bg-white\|text-purple-600" \
  "src/app/(auth)/login/_components/LoginForm.tsx" \
  "src/app/(auth)/login/_components/SetupPasswordForm.tsx" \
  "src/app/(protected)/configuracoes/_components/NotificationToggle.tsx" \
  "src/app/(protected)/expediente/_components/ExpedienteContent.tsx" \
  "src/app/(protected)/configuracoes/_components/ConfiguracoesSidebar.tsx"
```

Expected: TypeScript clean, grep returns no output.

- [ ] **Step 7: Final sweep — confirm zero remaining hardcoded colors**

```bash
grep -rn "text-white\|bg-white\|border-gray-\|text-gray-\|placeholder-gray-\|bg-purple-500\|bg-blue-500\|bg-green-500\|bg-pink-500\|bg-indigo-500\|text-purple-600" \
  src/app/ --include="*.tsx" | \
  grep -v "src/lib/ui/" | \
  grep -v "bg-black" | \
  grep -v "ProfilePhotoModal"
```

Expected: no output. Any remaining hits are bugs — fix before committing.

- [ ] **Step 8: Commit**

```bash
git add \
  "src/app/(auth)/login/_components/LoginForm.tsx" \
  "src/app/(auth)/login/_components/SetupPasswordForm.tsx" \
  "src/app/(protected)/configuracoes/_components/NotificationToggle.tsx" \
  "src/app/(protected)/expediente/_components/ExpedienteContent.tsx" \
  "src/app/(protected)/configuracoes/_components/ConfiguracoesSidebar.tsx"
git commit -m "refactor(ui): substitui cores hardcoded residuais por tokens semânticos"
```

---

---

## Task 8: Rebranding — replace `agendaflow` with `presencia`

**Files:**

- Modify (bulk): all `src/` files with `@author agendaflow.com.br` JSDoc (~120 files)
- Modify: `package.json`
- Modify: `.env.example`
- Modify: `README.md`
- Modify: `typedoc.json`
- Modify: `docs/superpowers/plans/2026-06-10-phase1-auth-foundation.md`

**Out of scope (intentional):**

- Cloudinary folder paths (`agendaflow/profile`, `agendaflow/services`) — kept as-is; existing uploaded images are stored under these paths in production and should not be migrated.
- `package-lock.json` — regenerated automatically by npm, not edited by hand.

- [ ] **Step 1: Replace `@author agendaflow.com.br` across all `src/` files**

```bash
find src/ -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.css" \) \
  -exec sed -i '' 's/@author agendaflow\.com\.br/@author presencia.com.br/g' {} +
```

Verify the count dropped to zero:

```bash
grep -rn "@author agendaflow" src/
```

Expected: no output.

- [ ] **Step 2: Update `package.json`**

Find:

```json
"name": "agendaflow",
```

Replace with:

```json
"name": "presencia",
```

Then regenerate the lock file so `package-lock.json` stays consistent:

```bash
npm install --package-lock-only
```

- [ ] **Step 3: Update `.env.example`**

Find line 2 (comment):

```
# AgendaFlow / Presencia – Variáveis de ambiente
```

Replace with:

```
# Presencia – Variáveis de ambiente
```

Find line 12 (example URL):

```
NEXT_PUBLIC_API_URL=http://app.agendaflow.com.br/api/v1
```

Replace with:

```
NEXT_PUBLIC_API_URL=http://app.presencia.com.br/api/v1
```

- [ ] **Step 4: Update `README.md`**

Apply these replacements (use replace_all where appropriate):

| Old                                                     | New                                                    |
| ------------------------------------------------------- | ------------------------------------------------------ |
| `# AgendaFlow – Gestor de Audiência`                    | `# Presencia – Gestor de Audiência`                    |
| `O **AgendaFlow** é o frontend web`                     | `O **Presencia** é o frontend web`                     |
| `git clone <url-do-repositorio-interno> web-agendaflow` | `git clone <url-do-repositorio-interno> web-presencia` |
| `cd web-agendaflow`                                     | `cd web-presencia`                                     |

- [ ] **Step 5: Update `typedoc.json`**

Find:

```json
"name": "AgendaFlow",
```

Replace with:

```json
"name": "Presencia",
```

- [ ] **Step 6: Update historical plan doc**

In `docs/superpowers/plans/2026-06-10-phase1-auth-foundation.md`, replace all occurrences of `web-agendaflow` with `web-presencia`:

```bash
sed -i '' 's/web-agendaflow/web-presencia/g' \
  "docs/superpowers/plans/2026-06-10-phase1-auth-foundation.md"
```

Verify:

```bash
grep -n "agendaflow" "docs/superpowers/plans/2026-06-10-phase1-auth-foundation.md"
```

Expected: no output.

- [ ] **Step 7: Verify TypeScript still clean**

```bash
npx tsc --noEmit
```

Expected: no output (zero errors). This confirms the JSDoc substitution didn't accidentally corrupt any TS syntax.

- [ ] **Step 8: Final sweep — confirm zero remaining `agendaflow` in source + config**

```bash
grep -rni "agendaflow" src/ package.json .env.example README.md typedoc.json \
  "docs/superpowers/plans/2026-06-10-phase1-auth-foundation.md"
```

Expected: no output. Any remaining hits should be investigated before committing.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore(rebranding): substitui todas as referências agendaflow → presencia"
```

---

## Self-Review Checklist

**Spec coverage:**

- [x] Category A (`text-white` on gradient buttons) → Task 3 (15 files)
- [x] Category B (`bg-white` structural surfaces) → Task 4 (7 files) + Task 2 (ContactCard)
- [x] Category C (`bg-white` filter inputs) → Task 5
- [x] Category D (`border-gray-*`) → Task 5 (filters) + Task 4 (PresenciaNewConversationModal)
- [x] Category E (`placeholder-gray-400` v3 syntax) → Task 5
- [x] Category F (`text-gray-*`) → Task 6 + Task 2 (ContactCard)
- [x] Category G (avatar palette) → Task 1 (theme.css) + Task 2 (ContactCard)
- [x] Category H (modal backdrops `bg-black/N`) → intentionally excluded (keep as-is)
- [x] Category I (login shimmer `bg-white/30`) → Task 7
- [x] Category J (toggle thumbs `bg-white`) → Task 7
- [x] Category K (`text-purple-600`) → Task 7
- [x] `ProfilePhotoModal.tsx:187` (`bg-black/60 text-white`) → intentionally excluded (image action button)
- [x] `bg-linear-to-t from-black/20` (`ServiceCard.tsx`) → intentionally excluded (image gradient)
- [x] `agendaflow` rebranding → Task 8 (~120 JSDoc comments, package.json, .env.example, README.md, typedoc.json, historical plan doc)
- [x] Cloudinary folder paths (`agendaflow/profile`, `agendaflow/services`) → intentionally excluded (production data)

**No placeholders:** All steps have exact old/new strings.

**Type consistency:** No type changes in this plan — purely CSS class strings and text substitutions.
