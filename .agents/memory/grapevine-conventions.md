---
name: Grapevine project conventions
description: Key rules, gotchas, and decisions for The Grapevine school magazine project.
---

## School name
Always "Colchester Royal Grammar School" — never "Clitheroe" or anything else.

## Font
DM Sans everywhere. No `font-serif` class anywhere in the UI (removing it is a recurring task). Only exception: RichEditor prose area (for content preview).

## Liquid glass background
`body { background-color: transparent }` — the fixed `.liquid-bg` element provides the visual base. html element has a near-white fallback (`hsl(0 0% 97%)`). This makes orbs bleed through the whole page so glass panels blur vivid colours behind them.

**Why:** iOS 26 liquid glass requires the colourful gradient to be visible behind glass panels everywhere, not just on individual cards.

## Session auth
In-memory `Map<token, userId>` in `auth.ts`. Sessions are cleared on server restart — users must re-login. This is intentional for simplicity; do not replace with DB sessions unless explicitly asked.

## Owner account
- Email: `thegrapevinecrgs@gmail.com`
- Hardcoded in `OWNER_EMAIL` const in `auth.ts`
- Re-seeded on each boot via `ensureOwner()`

## Site settings
- Initialised on boot via `initSiteSettings()` in `index.ts`
- Single row in `site_settings` table (always exactly one row)
- Consumed via `SiteSettingsProvider` wrapping the app in `App.tsx`

## API server zod
Cannot import `zod` directly in api-server — use `@workspace/api-zod` generated schemas or `drizzle-zod` schemas from `@workspace/db`.

## Codegen workflow
After editing `lib/api-spec/openapi.yaml`:
1. Run `pnpm --filter @workspace/api-spec run codegen`
2. Then write/update route handlers and frontend hooks
After editing `lib/db/src/schema/`:
1. Run `pnpm --filter @workspace/db run push`

## Category pages
Branded as "Issues" not "Categories" throughout the UI.

## Tiptap
TextStyle and Color must be named imports, not defaults.
