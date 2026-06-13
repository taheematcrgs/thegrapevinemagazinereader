---
name: Grapevine auth setup
description: How authentication works in The Grapevine app — session tokens, roles, owner account
---

Sessions are stored in an in-memory Map (token → userId) in `artifacts/api-server/src/routes/auth.ts`. Server restart clears all sessions.

Owner email is hardcoded: `thegrapevinecrgs@gmail.com`. Default owner password set on first boot: `grapevine2024owner`.

Roles: `owner` | `admin` | `reader` (pgEnum in `lib/db/src/schema/users.ts`).

Frontend auth context is in `artifacts/grapevine/src/lib/auth.tsx`. Token stored in localStorage as `grapevine_token`.

Route protection: `ProtectedRoute` component with `requireRole="admin"` or `requireRole="owner"`.

**Why in-memory sessions:** Avoids a sessions DB table for now. Acceptable for a small team magazine. If persistence across restarts is needed, add a sessions table.

**How to apply:** If the server restarts and editors are logged out, they just log in again. This is expected behavior.
