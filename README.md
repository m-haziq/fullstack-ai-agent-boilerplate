# Fullstack AI Agent Boilerplate

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/m-haziq/fullstack-ai-agent-boilerplate/pulls)
[![Built for Claude Code](https://img.shields.io/badge/Built%20for-Claude%20Code-orange)](https://claude.ai/code)
[![Stack: React + Express + Prisma](https://img.shields.io/badge/Stack-React%2019%20%2B%20Express%20%2B%20Prisma-blue)](#stack)

> A production-ready full-stack starter built for AI coding agents. Every layer ships with a `CLAUDE.md` that gives agents the full architectural context they need — so they write correct code on the first try.

---

## Why this exists

Generic boilerplates are built for humans who can explore, infer, and ask questions. AI coding agents work best with **explicit, structured context**: where files go, how auth works, which patterns to follow, what already exists.

This boilerplate ships three `CLAUDE.md` files — one per layer — that act as an always-available architectural spec for any agent (Claude Code, Cursor, Copilot, Codex). Agents reading these files know:

- Every API endpoint, its auth requirements, and response shapes
- The exact file to create for a new feature (and what goes in it)
- How to retheme the entire app by editing one CSS file
- The multi-tenant pattern, JWT payload shape, and DB query conventions

The result: agents build features that fit the codebase on the first attempt.

---

## Demo

> Add a 30-second GIF here showing a coding agent reading CLAUDE.md and building a feature correctly on the first try.
>
> Recommended: [VHS by Charm](https://github.com/charmbracelet/vhs) for terminal GIFs.
> Save as `.github/assets/demo.gif` and replace this block with:
> `![Demo](.github/assets/demo.gif)`

---

## Stack

| Layer        | Technology |
|--------------|-----------|
| Frontend     | React 19, Vite 7, TypeScript, Tailwind CSS v4, shadcn/ui |
| Routing      | TanStack Router (file-based, auto-generated) |
| Server state | TanStack Query |
| Client state | Zustand (explicit localStorage, no middleware) |
| Backend      | Express 5, TypeScript, Node.js |
| ORM          | Prisma 6 |
| Database     | PostgreSQL |
| Auth         | JWT — signed with `{ id, email, tenantId }`, zero DB lookups per request |
| Forms        | react-hook-form + zod |
| Icons        | lucide-react |
| Testing      | Vitest + Testing Library (frontend), Playwright (E2E) |

---

## Quick Start

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
npm install
npm run db:migrate:dev
npm run dev                   # → http://localhost:3000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                   # → http://localhost:3001
```

Open http://localhost:3001. You get:

- `/signup` and `/login` — fully wired auth forms with validation
- `/dashboard` — JWT-protected page, auto-redirects if not authenticated
- `/` — smart redirect based on auth state

---

## What's included out of the box

### Authentication (full stack)
- Signup / login forms with zod validation
- JWT signed with `{ id, email, tenantId }` — 1-hour expiry
- Token stored in `localStorage.auth_token`, auto-injected on every API request
- Auth guard on all protected routes — redirect to `/login` if unauthenticated
- Zero DB calls per authenticated request — JWT decoded directly in middleware
- Password never returned in responses

### Frontend
- File-based routing — add a file, get a route
- `@/` path alias — no `../../` anywhere
- shadcn/ui pre-installed: Button (6 variants), Input, Label, Card
- Global theming via a single CSS file — change primary color in one line
- Dark mode support — CSS class-based, toggle at runtime

### Backend
- Clean 3-layer architecture: `routes/` → `api/` → `models/`
- Full CRUD for Posts (JWT-protected)
- Multi-tenant pattern — every model has `tenantId`, scoped from JWT
- Health check: `/health` → `{ status: "ok" }`
- Global error handler
- Production Dockerfile — multi-stage build, runs `prisma migrate deploy` on start

---

## Built for coding agents

Each directory ships a `CLAUDE.md` tailored to that layer:

| File | What it covers |
|------|----------------|
| [`CLAUDE.md`](./CLAUDE.md) | Full project overview, auth flow, API reference, "Adding a New Feature" walkthrough |
| [`backend/CLAUDE.md`](./backend/CLAUDE.md) | Prisma workflow, 6-step "add a resource" guide, deployment notes |
| [`frontend/CLAUDE.md`](./frontend/CLAUDE.md) | Routing conventions, theming, shadcn usage, apiClient, authStore, form patterns |

An agent working in any subdirectory has everything it needs without reading source files.

### Adding a new feature (what an agent sees)

The root `CLAUDE.md` includes a complete walkthrough from schema to rendered page — every step has a working code example. An agent asked to "add a widgets feature" knows exactly:

1. What to add to `prisma/schema.prisma`
2. What migration command to run
3. What files to create in `backend/src/models/`, `api/`, `routes/`
4. How to register the route in `src/index.ts`
5. Where to put the TanStack Query hook in `frontend/src/features/`
6. How to create the protected route file

---

## Theming

Change the entire app's color scheme by editing one value in `frontend/src/styles/tailwind.css`:

```css
/* Blue */   --primary: oklch(0.5 0.2 240);
/* Green */  --primary: oklch(0.5 0.18 145);
/* Purple */ --primary: oklch(0.5 0.2 270);
/* Red */    --primary: oklch(0.5 0.22 20);
```

Change the font by updating one `@import` and one CSS variable. The file is self-documenting — an agent can retheme the full app without reading any other file.

---

## Project Structure

```
fullstack-ai-agent-boilerplate/
├── CLAUDE.md                       ← agent context: full project overview
├── docker-compose.yml              ← PostgreSQL container
├── frontend/
│   ├── CLAUDE.md                   ← agent context: frontend layer
│   ├── .env.example
│   └── src/
│       ├── lib/apiClient.ts        ← fetch wrapper, auto-injects Bearer token
│       ├── store/authStore.ts      ← Zustand auth (explicit localStorage)
│       ├── styles/tailwind.css     ← single file controls all theming
│       ├── components/ui/          ← shadcn components (your code, edit freely)
│       ├── routes/                 ← TanStack Router file-based routes
│       ├── pages/                  ← page-level components
│       └── features/               ← TanStack Query hooks per entity
└── backend/
    ├── CLAUDE.md                   ← agent context: backend layer
    ├── .env.example
    ├── Dockerfile                  ← multi-stage, runs migrations on start
    ├── prisma/schema.prisma        ← single source of truth for DB schema
    ├── config/index.ts             ← all env vars in one place
    └── src/
        ├── middleware.ts           ← JWT decode → req.user (no DB call)
        ├── routes/                 ← URL mapping only
        ├── api/                    ← request/response logic
        └── models/                 ← Prisma query wrappers
```

---

## Environment Variables

### Backend (`backend/.env`)
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
JWT_SECRET_KEY=change_this_in_production
PORT=3000
```

### Frontend (`frontend/.env`)
```
VITE_APP_ENVIRONMENT=development
VITE_API_URL=http://localhost:3000
```

---

## Scripts

### Backend
```bash
npm run dev              # dev server with nodemon
npm run build            # compile TypeScript → dist/
npm start                # run compiled output
npm run db:migrate:dev   # create + apply migration (dev)
npm run db:migrate       # apply pending migrations (production)
npm run db:studio        # open Prisma Studio
```

### Frontend
```bash
npm run dev              # dev server at :3001
npm run build            # type-check + production build
npm run test:unit        # Vitest unit tests
npm run test:e2e         # Playwright E2E tests
npm run lint             # ESLint (0 warnings allowed)
```

---

## Production

The backend Dockerfile runs `prisma migrate deploy` automatically before starting — no manual migration step on deploy.

```bash
# Backend
docker build -t my-app-backend ./backend
docker run -e DATABASE_URL=... -e JWT_SECRET_KEY=... -p 3000:3000 my-app-backend

# Frontend — static files, serve with nginx/CDN
cd frontend && npm run build   # output in dist/
```

---

## Contributing

PRs welcome. Keep changes focused — this is a minimal boilerplate, not a framework. If you're adding something, it should be something every app built on this needs.

1. Fork the repo
2. Create a branch: `git checkout -b feat/your-feature`
3. Commit with conventional commits: `feat:`, `fix:`, `docs:`
4. Open a PR

---

## License

MIT — use it for anything, including commercial projects.
