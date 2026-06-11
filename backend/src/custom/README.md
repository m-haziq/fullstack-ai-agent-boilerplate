# `backend/src/custom/` — CUSTOM business logic (Claude-editable)

This is the extension point for logic that is **not** standard CRUD: workflows,
integrations, aggregate endpoints, background jobs, domain rules.

Guidelines:

- Reuse `src/lib/prisma.ts` (the singleton) and `src/lib/validate.ts`.
- Reuse `src/middleware.ts` (`jwtCheck`) to protect routes.
- Always scope queries by `req.user.id` / `req.user.tenantId` — never trust a
  client-supplied tenant or owner id.
- Register custom routers in `src/index.ts` (e.g. `app.use('/api/reports', reportRoutes)`).

Do **not** duplicate standard CRUD that already exists under
[`../generated/`](../generated/). Generated resources already expose secure
list/create/update/delete endpoints.
