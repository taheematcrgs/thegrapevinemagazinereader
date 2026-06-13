# The Grapevine

The official school magazine web app for Colchester Royal Grammar School (CRGS) — built with Apple iOS 26 Liquid Glass UI, Framer Motion animations, and a full editorial workflow.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port from `$PORT`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (`artifacts/api-server`)
- Frontend: React + Vite + TailwindCSS v4 (`artifacts/grapevine`)
- DB: PostgreSQL + Drizzle ORM (`lib/db`)
- Rich editor: Tiptap
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec`)
- Build: esbuild (CJS bundle)
- Animations: Framer Motion
- Font: DM Sans (no serif anywhere in UI)

## Where things live

- DB schema: `lib/db/src/schema/` — `articles.ts` (articles, categories, comments, site_settings) + `users.ts`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Generated React Query hooks: `lib/api-client-react/src/generated/`
- Generated Zod schemas: `lib/api-zod/src/generated/`
- API routes: `artifacts/api-server/src/routes/`
- Frontend pages: `artifacts/grapevine/src/pages/`
- CSS/theme: `artifacts/grapevine/src/index.css` — Liquid Glass CSS variables
- Site settings context: `artifacts/grapevine/src/lib/site-settings.tsx`

## Architecture decisions

- **Contract-first API**: OpenAPI spec is source of truth; run codegen after any spec change.
- **In-memory sessions**: Auth sessions stored in a `Map<token, userId>` in `auth.ts` — clears on server restart. Users must re-login after server restart.
- **Site settings initialised on boot**: `initSiteSettings()` in `index.ts` ensures a row always exists in `site_settings` table.
- **Body transparent**: `body { background-color: transparent }` so the fixed `liquid-bg` orbs bleed through the whole page — glass elements blur the vivid colours behind them.
- **Owner always re-seeded**: `ensureOwner()` runs on each boot to guarantee the owner account exists and has the correct role.

## Product

- **Public readers**: Browse articles by issue (category), search, read full articles with comments, see featured hero article.
- **Editors (admin)**: Log in to write/edit/publish articles, manage issues (categories), update their own account settings.
- **Owner**: Full Owner Panel with Team management (add/remove editors), Site Settings (magazine name, tagline, school name, about text, accent colour), and My Account.

## User preferences

- School name: **Colchester Royal Grammar School** (not Clitheroe — do not change)
- Font: DM Sans everywhere — NO `font-serif` class in any UI element
- Owner email: `thegrapevinecrgs@gmail.com` / password: `grapevine2024owner`
- Admin (taheemhos@crgs.co.uk) password: `grapevine2024admin`
- UI style: Apple iOS 26 Liquid Glass — vivid floating orbs, 48–64px blur, specular highlights, iridescent sheen
- Category pages branded as "Issues" not "Categories"

## Gotchas

- After editing the OpenAPI spec, **always run codegen** (`pnpm --filter @workspace/api-spec run codegen`) before using new hooks.
- After editing DB schema, **always run DB push** (`pnpm --filter @workspace/db run push`).
- Do NOT edit generated files in `lib/api-client-react/src/generated/` or `lib/api-zod/src/generated/` directly.
- The `api-server` cannot import `zod` directly — use `@workspace/api-zod` generated schemas or `drizzle-zod` schemas from `@workspace/db`.
- Tiptap `TextStyle` and `Color` must be named imports, not defaults.
- Do not run `pnpm dev` at workspace root — use workflow restart instead.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
