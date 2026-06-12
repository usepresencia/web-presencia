# Spec: Hardcoded Colors Refactor

**Goal:** Replace all raw color scales (black, white, gray-N, red, green, etc.) with semantic design tokens from `theme.css`, enabling correct dark-mode adaptation and consistent theming.

**Scope:** `src/` — excludes `src/lib/ui/` (shadcn primitives, separate concern).

---

## Design Tokens Reference

All tokens are declared in `src/app/theme.css` `:root` and mapped in `@theme`.

| Tailwind class            | Token                  | Value (light)                            |
| ------------------------- | ---------------------- | ---------------------------------------- |
| `bg-background`           | `--background`         | `hsl(240 4% 95%)` — page bg (light gray) |
| `bg-card`                 | `--card`               | `#ffffff` — raised surface               |
| `bg-popover`              | `--popover`            | `#ffffff` — floating overlay surface     |
| `text-foreground`         | `--foreground`         | `hsl(228 30% 8%)`                        |
| `text-card-foreground`    | `--card-foreground`    | `hsl(228 30% 8%)`                        |
| `text-muted-foreground`   | `--muted-foreground`   | `hsl(222 12% 48%)`                       |
| `text-primary-foreground` | `--primary-foreground` | `#ffffff`                                |
| `border-border`           | `--border`             | `hsl(216 33% 89%)`                       |
| `border-border-light`     | `--border-light`       | `hsl(216 33% 89% / 0.6)`                 |
| `bg-muted`                | `--muted`              | `hsl(240 14% 95%)`                       |
| `bg-input`                | `--input`              | `hsl(216 33% 89%)`                       |
| `bg-destructive`          | `--destructive`        | `hsl(0 86% 60%)`                         |
| `text-destructive`        | —                      | same                                     |
| `bg-success`              | `--success`            | `hsl(142 72% 33%)`                       |
| `text-success-foreground` | `--success-foreground` | `#ffffff`                                |
| `bg-info`                 | `--info`               | `hsl(205 80% 56%)`                       |

---

## Category A — `text-white` on `bg-primary-gradient` buttons

**Problem:** Buttons with `bg-primary-gradient` hardcode `text-white` instead of using the semantic foreground token for the primary color.

**Fix:** Replace `text-white` → `text-primary-foreground` on every button/element that also has `bg-primary-gradient`.

**Why it matters:** `--primary-foreground` is `#ffffff` today, but using the semantic token makes every button automatically correct if the brand gradient changes.

**Files and lines:**

| File                                                                                     | Line         | Current      | Replacement               |
| ---------------------------------------------------------------------------------------- | ------------ | ------------ | ------------------------- |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioDetailPanel.tsx`     | 45           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioIntegrationBody.tsx` | 50           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/calendario/_components/CalendarioSidebar.tsx`         | 37, 79       | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx`  | 54, 131      | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppDetailPanel.tsx`         | 82, 171, 180 | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppEmbeddedSignupStep.tsx`  | 155          | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppIntegrationBody.tsx`     | 50           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppMethodChoice.tsx`        | 79           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/contatos/_components/ContatosHeader.tsx`                            | 28           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/expediente/_components/ExpedienteHeader.tsx`                        | 31           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/painel-presencia/_components/PainelPresenciaContent.tsx`            | 54, 79       | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`                | 54, 136      | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx`                      | 38           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/presencia/_components/PresenciaSidebar.tsx`                         | 86           | `text-white` | `text-primary-foreground` |
| `src/app/(protected)/servicos/_components/ServicosHeader.tsx`                            | 29           | `text-white` | `text-primary-foreground` |

**Not in scope (intentional):**

- `ProfilePhotoModal.tsx:187` — `text-white` is on `bg-black/60` (image action button), not a brand gradient. Keep as-is.
- `ContactCard.tsx:164` — `text-white` is on colorful avatar initials background. Covered in Category F below.

---

## Category B — `bg-white` on raised surfaces

**Problem:** Cards, sidebars, modal containers and skeletons hardcode `bg-white` instead of `bg-card`.

**Fix:** Replace `bg-white` → `bg-card` on all structural surfaces (cards, panels, modals, skeletons).

**Files and lines:**

| File                                                                                    | Line   | Current    | Notes                          |
| --------------------------------------------------------------------------------------- | ------ | ---------- | ------------------------------ |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx` | 43     | `bg-white` | mobile header panel            |
| `src/app/(protected)/contatos/_components/ContactCard.tsx`                              | 107    | `bg-white` | contact card container         |
| `src/app/(protected)/contatos/_components/ContatosSkeleton.tsx`                         | 13     | `bg-white` | skeleton card                  |
| `src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx`           | 60     | `bg-white` | modal container                |
| `src/app/(protected)/presencia/_components/PresenciaSidebar.tsx`                        | 69, 79 | `bg-white` | sidebar panel (empty + loaded) |
| `src/app/(protected)/presencia/_components/PresenciaSkeleton.tsx`                       | 12     | `bg-white` | skeleton sidebar               |
| `src/app/(protected)/painel-presencia/_components/PainelPresenciaSkeleton.tsx`          | 12     | `bg-white` | skeleton header                |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`               | 37     | `bg-white` | mobile header panel            |

---

## Category C — `bg-white` on filter inputs and dropdowns

**Problem:** Search inputs and filter dropdown triggers use `bg-white` instead of `bg-card` (they are white boxes on the `bg-background` page surface).

**Fix:** Replace `bg-white` → `bg-card`.

**Files and lines:**

| File                                                           | Lines      | Pattern                    |
| -------------------------------------------------------------- | ---------- | -------------------------- |
| `src/app/(protected)/contatos/_components/ContatosFilters.tsx` | 49, 54, 69 | `border-gray-300 bg-white` |
| `src/app/(protected)/servicos/_components/ServicosFilters.tsx` | 46, 51     | `border-gray-300 bg-white` |
| `src/app/(protected)/expediente/_components/DayRowCard.tsx`    | 63         | `border-gray-300 bg-white` |

---

## Category D — `border-gray-*` on cards, inputs and modals

**Problem:** Border colors hardcode Tailwind scale values instead of the semantic `border` token.

**Replacement mapping:**

| Current           | Replacement           | Reason                                                                        |
| ----------------- | --------------------- | ----------------------------------------------------------------------------- |
| `border-gray-300` | `border-border`       | input/filter border — matches `--border` value                                |
| `border-gray-200` | `border-border`       | card border — same token, slightly lighter than 300 but semantically "border" |
| `border-gray-100` | `border-border-light` | very faint divider — matches `--border-light` (border at 60% opacity)         |

**Files and lines:**

| File                                                                          | Line       | Current           | Replacement           |
| ----------------------------------------------------------------------------- | ---------- | ----------------- | --------------------- |
| `src/app/(protected)/contatos/_components/ContatosFilters.tsx`                | 49, 54, 69 | `border-gray-300` | `border-border`       |
| `src/app/(protected)/servicos/_components/ServicosFilters.tsx`                | 46, 51     | `border-gray-300` | `border-border`       |
| `src/app/(protected)/expediente/_components/DayRowCard.tsx`                   | 63         | `border-gray-300` | `border-border`       |
| `src/app/(protected)/contatos/_components/ContactCard.tsx`                    | 107        | `border-gray-200` | `border-border`       |
| `src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx` | 61         | `border-gray-100` | `border-border-light` |

---

## Category E — `placeholder-gray-400` (also a Tailwind v4 syntax bug)

**Problem:** `placeholder-gray-400` is Tailwind v3 syntax. In Tailwind v4 the correct form is the variant `placeholder:text-{color}`. These utilities silently produce no CSS output in v4.

**Fix:** Replace `placeholder-gray-400` → `placeholder:text-muted-foreground`.

**Files and lines:**

| File                                                           | Lines  |
| -------------------------------------------------------------- | ------ |
| `src/app/(protected)/contatos/_components/ContatosFilters.tsx` | 49, 69 |
| `src/app/(protected)/servicos/_components/ServicosFilters.tsx` | 46     |

---

## Category F — `text-gray-*` for secondary/muted text

**Problem:** Descriptive and secondary text uses raw `text-gray-{N}` instead of `text-muted-foreground`.

**Fix:** Replace all with `text-muted-foreground`.

**Files and lines:**

| File                                                                                    | Lines    | Current         |
| --------------------------------------------------------------------------------------- | -------- | --------------- |
| `src/app/(protected)/contatos/_components/ContactCard.tsx`                              | 178, 184 | `text-gray-600` |
| `src/app/(protected)/presencia/_components/PresenciaEmptyState.tsx`                     | 32       | `text-gray-500` |
| `src/app/(protected)/presencia/_components/PresenciaNewConversationModal.tsx`           | 112      | `text-gray-400` |
| `src/app/(protected)/configuracoes/whatsapp/_components/WhatsAppConnectionsSidebar.tsx` | 109, 186 | `text-gray-500` |
| `src/app/(protected)/painel-presencia/_components/ProfileListSidebar.tsx`               | 106, 187 | `text-gray-500` |

---

## Category G — Contact avatar initials palette (`bg-green-500`, `bg-purple-500`, etc.)

**Problem:** `ContactCard.tsx` cycles through a hardcoded array of raw color classes for avatar initials backgrounds:

```tsx
// ContactCard.tsx:44-51
const AVATAR_COLORS = [
    'bg-purple-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-orange-500', // (or similar)
    'bg-pink-500',
    'bg-indigo-500',
];
```

This is decorative and intentionally varied, but raw scale values won't adapt to a future palette change.

**Fix:** Define 6 avatar palette tokens in `theme.css` and expose them in `@theme`:

```css
/* theme.css :root */
--avatar-1: hsl(271 81% 56%); /* purple */
--avatar-2: hsl(217 91% 60%); /* blue */
--avatar-3: hsl(142 72% 33%); /* green — reuse --success */
--avatar-4: hsl(22 91% 51%); /* orange — reuse --primary */
--avatar-5: hsl(330 81% 60%); /* pink */
--avatar-6: hsl(239 84% 67%); /* indigo */

/* theme.css @theme */
--color-avatar-1: var(--avatar-1);
--color-avatar-2: var(--avatar-2);
--color-avatar-3: var(--avatar-3);
--color-avatar-4: var(--avatar-4);
--color-avatar-5: var(--avatar-5);
--color-avatar-6: var(--avatar-6);
```

Then in `ContactCard.tsx`:

```tsx
const AVATAR_COLORS = [
    'bg-avatar-1',
    'bg-avatar-2',
    'bg-avatar-3',
    'bg-avatar-4',
    'bg-avatar-5',
    'bg-avatar-6',
];
```

The `text-white` on avatar initials (line 164) becomes `text-primary-foreground` (both are `#ffffff`, but semantic).

---

## Category H — Modal backdrops (`bg-black/50`, `bg-black/40`, `bg-black/60`, `bg-black/80`)

**Assessment:** These are intentional semitransparent dark overlays layered over page content. `bg-black/50` is universally understood and correct in both light and dark mode (it darkens whatever is beneath).

**Decision: Keep as-is.** Do not define an overlay token — the opacity modifier already provides semantic meaning. The pattern is consistent with shadcn primitives (`alert-dialog.tsx` uses `bg-black/80`).

**Exception — `ProfilePhotoModal.tsx` clear button (line 187):** `bg-black/60 text-white` on an image action button is intentional — the black circle provides contrast against any photo. Keep.

---

## Category I — Login skeleton shimmer (`bg-white/30`)

**Files:**

- `src/app/(auth)/login/_components/LoginForm.tsx:153`
- `src/app/(auth)/login/_components/SetupPasswordForm.tsx:156`

**Assessment:** These are inside a dark gradient login background. `bg-white/30` creates a visible translucent shimmer. `bg-primary-foreground/30` is functionally identical (`--primary-foreground` is `#ffffff`) and more semantic.

**Fix:** Replace `bg-white/30` → `bg-primary-foreground/30`.

---

## Category J — Toggle thumb (`bg-white`)

**Files:**

- `src/app/(protected)/configuracoes/_components/NotificationToggle.tsx:33`
- `src/app/(protected)/expediente/_components/ExpedienteContent.tsx:83`

Both are the white thumb of a toggle switch rendered on top of a colored track.

**Fix:** Replace `bg-white` → `bg-primary-foreground`. Semantically: the toggle thumb is "the foreground of a primary-colored element".

---

## Category K — `text-purple-600` icon in ConfiguracoesSidebar

**File:** `src/app/(protected)/configuracoes/_components/ConfiguracoesSidebar.tsx:31`

**Assessment:** This is a Bell icon colored purple as a visual accent for a notification setting row. No direct semantic token maps to this intent today.

**Fix:** Replace `text-purple-600` → `text-info`. The `--info` token (`hsl(205 80% 56%)`) is the closest semantic "accent that isn't primary/destructive". If the design intent is specifically purple, add `--color-avatar-1` (purple) to `@theme` via Category G and use `text-avatar-1`.

---

## `bg-linear-to-t from-black/20 to-transparent` — Image gradient overlay

**File:** `src/app/(protected)/servicos/_components/ServiceCard.tsx:41`

**Assessment:** This is a CSS gradient overlaid on a service image for text readability. The `from-black/20` is intentional image design. Keep as-is.

---

## Summary of Replacements

| Pattern                               | Replacement                         | Count     |
| ------------------------------------- | ----------------------------------- | --------- |
| `text-white` on `bg-primary-gradient` | `text-primary-foreground`           | ~18       |
| `bg-white` on card/surface/sidebar    | `bg-card`                           | ~8        |
| `bg-white` on input/filter            | `bg-card`                           | ~5        |
| `border-gray-300`                     | `border-border`                     | ~5        |
| `border-gray-200`                     | `border-border`                     | ~1        |
| `border-gray-100`                     | `border-border-light`               | ~1        |
| `placeholder-gray-400`                | `placeholder:text-muted-foreground` | ~3        |
| `text-gray-{400,500,600}`             | `text-muted-foreground`             | ~7        |
| `bg-green-500` etc. avatar            | `bg-avatar-N` (new token)           | ~6 values |
| `bg-white/30` shimmer                 | `bg-primary-foreground/30`          | ~2        |
| `bg-white` toggle thumb               | `bg-primary-foreground`             | ~2        |
| `text-purple-600` icon                | `text-info`                         | ~1        |

**Intentional (no change):** `bg-black/N` modal backdrops, `bg-black/60 text-white` image action button, `bg-linear-to-t from-black/20` image gradient.

---

## Implementation Notes

- Changes are purely cosmetic; no logic changes required.
- Each category can be done independently with a simple find-and-replace + visual verification.
- Category G (avatar tokens) requires a `theme.css` change first, then the `ContactCard.tsx` array update.
- After each category, run `npx tsc --noEmit` to confirm no regressions.
- Visual verification: check that cards are still white, inputs have correct borders, and CTAs look identical.
