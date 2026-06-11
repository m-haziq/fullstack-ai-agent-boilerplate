# `frontend/src/custom/` — CUSTOM UI & workflows (Claude-editable)

The extension point for bespoke screens, dashboards, and multi-step workflows
that go beyond standard generated CRUD.

Rules:

- **Reuse the Orval hooks** in `@/api/generated/**` — never write a manual API
  client or hand-rolled React Query hook for a resource that already has one.
- Reuse UI primitives from `@/components/ui/**` and layout/state helpers from
  `@/components/common/**`.
- Wire custom screens into the router under `src/routes/**`.

Do **not** duplicate generated pages from `src/generated/**`.
