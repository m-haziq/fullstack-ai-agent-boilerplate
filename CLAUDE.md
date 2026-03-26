# Full Stack Coding Agent Boilerplate

Lightweight, modern full stack boilerplate pre-wired with JWT authentication. Optimized for AI coding agents building web apps and MVPs.

## Stack

| Layer      | Technology                                                          |
|------------|---------------------------------------------------------------------|
| Frontend   | React 19, Vite, TypeScript, TanStack Router/Query, Zustand, Tailwind CSS v4, shadcn/ui |
| Backend    | Express 5, TypeScript, Node.js                                      |
| ORM        | Prisma                                                              |
| Database   | PostgreSQL (shared, multi-tenant via `tenantId`)                   |
| Auth       | JWT — token stored in localStorage, auto-injected by apiClient     |

## Quick Start

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env          # DATABASE_URL is pre-filled for local docker
npm install
npm run db:migrate:dev        # creates tables via Prisma migration
npm run dev                   # starts on :3000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                   # starts on :3001
```

## Project Structure

```
coding-agent-boilerplate/
├── CLAUDE.md                     ← you are here
├── docker-compose.yml            ← PostgreSQL container
├── frontend/
│   ├── CLAUDE.md                 ← frontend agent guide
│   └── src/
│       ├── lib/apiClient.ts      ← fetch wrapper, reads auth_token from localStorage
│       ├── store/authStore.ts    ← Zustand auth (explicit localStorage, no persist middleware)
│       ├── pages/                ← page-level components
│       ├── routes/               ← TanStack Router file-based routes
│       │   ├── __root.tsx        ← root layout with <Outlet />
│       │   ├── index.ts          ← "/" redirect (→ /dashboard or /login)
│       │   ├── login.tsx         ← "/login" public
│       │   ├── signup.tsx        ← "/signup" public
│       │   └── _authenticated/   ← protected routes (auth guard in _authenticated.tsx)
│       │       └── dashboard.tsx ← "/dashboard"
│       ├── components/           ← reusable UI components
│       ├── features/             ← feature slices (hooks + queries + local components)
│       └── hooks/                ← shared custom hooks
└── backend/
    ├── CLAUDE.md                 ← backend agent guide
    ├── Dockerfile                ← multi-stage production build
    ├── prisma/
    │   └── schema.prisma         ← single source of truth for DB schema
    ├── config/index.ts           ← all env vars in one place
    └── src/
        ├── index.ts              ← Express entry point
        ├── middleware.ts         ← jwtCheck (no DB call — decodes JWT only)
        ├── lib/prisma.ts         ← Prisma client singleton
        ├── routes/               ← Express Routers (URL → handler mapping only)
        ├── api/                  ← Route handler functions (req/res logic)
        └── models/               ← Prisma query wrappers
```

## Architecture

```
Browser
  │
  ├── TanStack Router   → file-based routing; _authenticated prefix = protected
  ├── TanStack Query    → server state, caching, background refetch
  ├── Zustand           → client auth state (user + token in localStorage)
  └── apiClient         → fetch wrapper, auto-injects Authorization: Bearer <token>
          │
          ▼
     Express API (:3000)
          │
          ├── /health              → liveness probe (no auth)
          ├── /api/auth/*          → public (login, signup)
          └── /api/*               → jwtCheck middleware → handler → model
                  │
                  ▼
            PostgreSQL (:5432)
                  │
                  └── Prisma ORM (type-safe, schema-driven, migrations)
```

## Auth Flow

1. User submits login/signup → `useAuthStore().login(email, password)`
2. `authStore` calls `POST /api/auth/login` via `apiClient`
3. Server signs JWT with `{ id, email, tenantId }`, returns `{ user, token }` (password stripped)
4. `authStore` saves token → `localStorage.auth_token`, user → `localStorage.auth_user`
5. `apiClient` reads `localStorage.auth_token` on every request → `Authorization: Bearer <token>`
6. Backend `jwtCheck` decodes token → sets `req.user = { id, email, tenantId }` — **no DB call**
7. On logout: both localStorage keys cleared → router redirects to `/login`
8. Auth guard: `routes/_authenticated.tsx` `beforeLoad` → redirects unauthenticated users to `/login`

## Multi-Tenant Pattern

Every table has a `tenantId` column (default: `"default"`). In the MVP generator:

- `tenantId` is set **once at signup** via `x-tenant-id` request header (defaults to `"default"`)
- After signup, `tenantId` is embedded in the JWT — authenticated endpoints read it from `req.user.tenantId`
- Never trust a per-request `x-tenant-id` header on authenticated routes — that's a privilege escalation vector
- All queries should include `where: { tenantId }` when operating in multi-tenant mode

```typescript
// Example: tenant-scoped query in a model
async function findAll(tenantId: string) {
  return prisma.post.findMany({ where: { tenantId } });
}
```

## Database Schema (`prisma/schema.prisma`)

### User
| field     | type   | notes                      |
|-----------|--------|----------------------------|
| id        | Int PK | auto-increment             |
| email     | String | unique                     |
| password  | String | bcrypt hash (never exposed)|
| tenantId  | String | default "default"          |
| createdAt | DateTime |                          |
| updatedAt | DateTime |                          |

### Post
| field     | type   | notes                      |
|-----------|--------|----------------------------|
| id        | Int PK | auto-increment             |
| title     | String | required                   |
| content   | String | optional                   |
| userId    | Int FK | → User.id CASCADE          |
| tenantId  | String | default "default"          |
| createdAt | DateTime |                          |
| updatedAt | DateTime |                          |

## API Endpoints

### Auth (public)
| Method | Path              | Body                  | Response             |
|--------|-------------------|-----------------------|----------------------|
| POST   | /api/auth/login   | `{ email, password }` | `{ user, token }`    |
| POST   | /api/auth/signup  | `{ email, password }` | `{ user, token }`    |

### Posts (JWT required)
| Method | Path          | Body                 | Response           |
|--------|---------------|----------------------|--------------------|
| GET    | /api/posts    | —                    | `Post[]`           |
| POST   | /api/posts    | `{ title, content }` | `Post`             |
| PUT    | /api/posts/:id| `{ title, content }` | `Post`             |
| DELETE | /api/posts/:id| —                    | `{ message }`      |

### Health
| Method | Path    | Response           |
|--------|---------|--------------------|
| GET    | /health | `{ status: "ok" }` |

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

## Adding a New Feature (Full Stack Pattern)

### 1. Add model to `prisma/schema.prisma`
```prisma
model Widget {
  id        Int      @id @default(autoincrement())
  name      String
  userId    Int      @map("user_id")
  tenantId  String   @default("default") @map("tenant_id")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([tenantId])
  @@map("widgets")
}
```

### 2. Run migration
```bash
cd backend && npm run db:migrate:dev -- --name add_widgets
```

### 3. Add model (`src/models/widget.ts`)
```typescript
import { prisma } from '../lib/prisma';
async function findByUser(userId: number) {
  return prisma.widget.findMany({ where: { userId } });
}
export default { findByUser };
```

### 4. Add API handler (`src/api/widget.ts`) + route (`src/routes/widget.ts`) + register in `src/index.ts`

### 5. Frontend: Add TanStack Query hook (`src/features/widgets/useWidgets.ts`)
```typescript
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../lib/apiClient';
export const useWidgets = () =>
  useQuery({ queryKey: ['widgets'], queryFn: () => apiClient.get('/api/widgets') });
```

### 6. Frontend: Add route file (`src/routes/_authenticated/widgets.tsx`) then run `npm run dev` to regenerate `routeTree.gen.ts`
