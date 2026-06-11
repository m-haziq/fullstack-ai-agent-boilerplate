# `shared/` — GENERATED contract artifacts

This directory holds artifacts the **external runner** owns and generates from
the `AppContract`.

## `openapi.yaml` — GENERATED, DO NOT HAND-EDIT

The single source of truth for the HTTP API surface. It is compiled
deterministically from the `AppContract` by the runner's OpenAPI compiler.

Downstream consumers (also generated — never hand-edited):

- **Frontend hooks** — `frontend/src/api/generated/**` via Orval
  (`npm run api:generate`).
- **Backend Prisma schema** — `backend/prisma/schema.prisma`.
- **Backend CRUD** — `backend/src/generated/**`.

### Rules

- Never hand-edit `openapi.yaml`. Change the `AppContract`; the runner recompiles it.
- Never hand-edit anything generated from it (Orval output, Prisma schema, generated CRUD).
- Add custom behaviour through the `custom/**` extension points, not by editing generated artifacts.

The committed spec is a **minimal valid starter** (auth + the `Post` reference
resource) so the boilerplate validates out of the box.
