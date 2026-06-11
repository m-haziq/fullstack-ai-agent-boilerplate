# Backend — Express + Prisma + PostgreSQL

REST API with JWT auth, Prisma, and PostgreSQL. Multi-tenant, contract-first.

## SOURCE OF TRUTH

```
- backend/prisma/schema.prisma is GENERATED from the AppContract — DO NOT hand-edit.
- backend/src/generated/**      is GENERATED standard CRUD — DO NOT hand-edit.
- Stable foundation (NOT generated): auth (routes/auth.ts, api/auth.ts,
  models/user.ts), middleware.ts, lib/, config/, index.ts.
- Add CUSTOM business logic ONLY in backend/src/custom/**.
- NEVER duplicate CRUD that already exists under generated/**.
```

## Commands

```bash
npm run dev              # nodemon dev server on :3000
npm run build            # tsc → dist/
npm run typecheck        # tsc --noEmit
npm run db:validate      # prisma validate (schema only, no DB connection)
npm run db:generate      # regenerate Prisma client
npm run db:migrate:dev   # create + apply a migration (dev)
npm run db:migrate       # apply migrations (prod/CI)
npm run db:studio        # Prisma Studio
npm run test:security    # security baseline (Vitest + Supertest; needs a running DB)
```

`test:security` boots the app via `createApp()` (no listener) and drives it with
Supertest. It needs a reachable `DATABASE_URL` with migrations applied
(`npm run db:migrate` first); CI provides a PostgreSQL service container.

## Environment (`backend/.env`)

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
JWT_SECRET_KEY=change_this_in_production
PORT=3000
```

- `DATABASE_URL` — read directly by Prisma. Required even for `db:validate`/`db:generate`.
- `JWT_SECRET_KEY` — accessed via `config.jwtSecret` only (never `process.env` directly).

## Directory structure

```
backend/src/
├── index.ts            ← createApp(): middleware, route registration, error handler.
│                          Exports the app (testable); listens only when run directly.
├── middleware.ts       ← jwtCheck: Bearer token → req.user { id,email,tenantId,role } (no DB call)
├── lib/
│   ├── prisma.ts       ← Prisma singleton (import from here always)
│   ├── validate.ts     ← zod request-validation middleware factory
│   ├── accessPolicy.ts ← scopeWhere(scope, ctx): owner|tenant|public → Prisma where
│   └── authorize.ts    ← requireRoles(...roles): minimal RBAC middleware (admin|member)
├── config/index.ts     ← all env vars (the only place process.env is read)
├── routes/auth.ts      ← STABLE: POST /api/auth/login, /signup
├── api/auth.ts         ← STABLE: login, signup handlers
├── models/user.ts      ← STABLE: user queries
├── generated/          ← GENERATED CRUD (do not hand-edit)
│   ├── registerRoutes.ts ← registry: wires every resource router into the app
│   ├── routes/         ← URL → handler mapping + jwtCheck + validate()
│   ├── api/            ← handlers (auth check, scoping, status codes)
│   ├── models/         ← Prisma wrappers, scoped via accessPolicy (Post = owner)
│   └── validators/     ← zod schemas (body/params/query)
└── custom/             ← CUSTOM logic (edit here)
```

The stable entry point never imports individual resource routers — the generated
`registerRoutes.ts` does. The compiler overwrites only that file when resources change.

## Security baseline (enforced by the generated pattern)

The `Post` resource under `generated/` is the **golden reference**. Every generated
resource MUST follow it:

- **Auth:** reject unauthenticated calls with `401`.
- **Access scope (the scoping rule):** every read/update/delete filters by the
  resource's scope, built via `scopeWhere(SCOPE, ctx)` from `lib/accessPolicy.ts` —
  `owner` (userId + tenantId), `tenant` (tenantId), or `public` (none). Post is
  `owner`, so it filters by **both** `req.user.id` and `req.user.tenantId`. The
  AppContract compiler picks the scope per resource. Updates/deletes use Prisma
  `updateMany`/`deleteMany` with the scoped filter and check `count`.
- **No existence leakage:** records the caller cannot access return `404`, never `403`/`200`.
- **Validation:** `validate({...})` enforces zod schemas; malformed input → `400`
  with `{ "message": "Validation failed", "issues": [...] }`. Malformed numeric ids → `400`.
- **Roles (RBAC):** `req.user.role` is `admin` | `member`. Restrict a route by composing
  `requireRoles('admin')` from `lib/authorize.ts` AFTER `jwtCheck`.
- **Tenant + role are server-controlled.** Signup ignores any `x-tenant-id` header,
  assigns the server-owned `'default'` tenant, and forces `role: 'member'`. Multi-org
  onboarding must use a **signed invitation token**, never a raw client header. Never
  derive an elevated role from client input.

```ts
// generated/models/post.ts — scoped update returns null when nothing matched
async function update(id, userId, tenantId, data) {
  const result = await prisma.post.updateMany({ where: { id, userId, tenantId }, data });
  if (result.count === 0) return null;            // → handler answers 404
  return prisma.post.findFirst({ where: { id, userId, tenantId } });
}
```

## Request validation (`lib/validate.ts`)

```ts
import validate from '../../lib/validate';
import { createPostBody, postIdParams } from '../validators/post';

router.post('/', jwtCheck, validate({ body: createPostBody }), handler);
router.put('/:id', jwtCheck, validate({ params: postIdParams, body: updatePostBody }), handler);
```

`validate` parses (and coerces) `body`/`params`/`query`, replacing them with typed
values, and returns the consistent error shape on failure.

## Adding behaviour

- **Standard CRUD for a new resource** → comes from the runner into `generated/**`.
  Do not hand-write it.
- **Custom logic** (workflows, aggregates, integrations) → `src/custom/**`. Reuse
  `lib/prisma`, `lib/validate`, `lib/accessPolicy`, and `middleware.jwtCheck`; scope
  queries with `scopeWhere(...)` (default to `owner` unless the data is meant to be
  tenant-wide or public). Register custom routers in `createApp()` (`src/index.ts`);
  generated resource routers are wired through `generated/registerRoutes.ts`.

## API endpoints

| Method | Path             | Auth | Notes                                   |
|--------|------------------|------|-----------------------------------------|
| GET    | /health          | —    | liveness, no DB                          |
| POST   | /api/auth/signup | —    | server-controlled tenant                 |
| POST   | /api/auth/login  | —    | returns `{ user, token }`                |
| GET    | /api/posts       | JWT  | owner+tenant scoped list                 |
| GET    | /api/posts/:id   | JWT  | scoped; 404 if not owned                  |
| POST   | /api/posts       | JWT  | validated body                           |
| PUT    | /api/posts/:id   | JWT  | scoped; 404 if not owned                  |
| DELETE | /api/posts/:id   | JWT  | scoped; 404 if not owned                  |

## Conventions

- `config/index.ts` is the only place `process.env` is read — use `config.*` elsewhere.
- `lib/prisma.ts` is the only Prisma client — import from there.
- `routes/` map URLs + middleware only; `api/` handle req/res; `models/` wrap queries.
- All handlers are `async` typed `Promise<any>` (Express 5 handles async errors).
- Never expose `password`, stack traces, or Prisma error details to clients.

## ECS Fargate notes

- Migrations run on container start (`prisma migrate deploy` in the Dockerfile CMD) — idempotent.
- `GET /health` → `{ status: "ok" }`, no DB dependency.
- Running `npm start` directly? Run `npm run db:migrate` first.
