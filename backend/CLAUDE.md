# Backend — Express + Prisma + PostgreSQL

REST API with JWT auth, Prisma ORM, and PostgreSQL. Multi-tenant ready.

## Commands

```bash
npm run dev              # start dev server with nodemon on :3000
npm run build            # compile TypeScript → dist/
npm start                # run compiled output (production)
npm run db:generate      # regenerate Prisma client after schema changes
npm run db:migrate:dev   # create + apply migration in dev (interactive)
npm run db:migrate       # apply pending migrations (production/CI)
npm run db:studio        # open Prisma Studio in browser
```

## Environment Variables (`backend/.env`)

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
JWT_SECRET_KEY=change_this_in_production
PORT=3000
```

- `DATABASE_URL` — read directly by Prisma; never pass manually in code
- `JWT_SECRET_KEY` — accessed via `config.jwtSecret` only (never `process.env` directly)

## Directory Structure

```
backend/
├── Dockerfile                  ← multi-stage production build for ECS Fargate
├── prisma/
│   └── schema.prisma           ← DB schema (single source of truth)
├── config/
│   └── index.ts                ← all env vars (import this, never use process.env directly)
└── src/
    ├── index.ts                ← Express app: middleware, routes, error handler
    ├── middleware.ts            ← jwtCheck: decodes Bearer token → req.user (no DB call)
    ├── lib/
    │   └── prisma.ts           ← Prisma client singleton (import from here always)
    ├── routes/                 ← Express Routers (URL mapping → handler reference only)
    │   ├── auth.ts             ← POST /api/auth/login, POST /api/auth/signup
    │   └── post.ts             ← CRUD /api/posts (all JWT-protected)
    ├── api/                    ← Route handler functions (req/res logic)
    │   ├── auth.ts             ← login, signup handlers
    │   └── post.ts             ← createPost, updatePost, deletePost, getPosts
    └── models/                 ← Prisma query wrappers (DB access only, no logic)
        ├── user.ts
        └── post.ts
```

## Database (Prisma)

### The Prisma client singleton
Always import from `src/lib/prisma.ts`:
```typescript
import { prisma } from '../lib/prisma';
const users = await prisma.user.findMany();
```

### Schema workflow
1. Edit `prisma/schema.prisma`
2. `npm run db:migrate:dev -- --name <description>` — creates migration file + applies it
3. `npm run db:generate` — regenerates the Prisma client types (auto-done by migrate:dev)

### Multi-tenant pattern
Every model includes `tenantId String @default("default")`. Filter all queries by `tenantId` when operating in multi-tenant mode:
```typescript
// In a model function
return prisma.post.findMany({ where: { userId, tenantId } });
```
`tenantId` is set **once at signup** from the `x-tenant-id` request header (defaults to `"default"`), then embedded in the JWT. All subsequent authenticated requests read `req.user.tenantId` — never trust a per-request header for the tenant identity.

## API Endpoints

### Public
| Method | Path              | Body                  | Response             |
|--------|-------------------|-----------------------|----------------------|
| GET    | /health           | —                     | `{ status: "ok" }`   |
| POST   | /api/auth/login   | `{ email, password }` | `{ user, token }`    |
| POST   | /api/auth/signup  | `{ email, password }` | `{ user, token }`    |

### Protected (requires `Authorization: Bearer <token>`)
| Method | Path           | Body                 | Response      |
|--------|----------------|----------------------|---------------|
| GET    | /api/posts     | —                    | `Post[]`      |
| POST   | /api/posts     | `{ title, content }` | `Post`        |
| PUT    | /api/posts/:id | `{ title, content }` | `Post`        |
| DELETE | /api/posts/:id | —                    | `{ message }` |

## Auth Flow

1. `POST /api/auth/login` — validates credentials, returns JWT signed with `{ id, email }`
2. Client sends `Authorization: Bearer <token>` on every subsequent request
3. `jwtCheck` middleware decodes token → `req.user = { id, email }` — **zero DB queries**
4. Handlers access `req.user.id` to scope operations to the authenticated user
5. Password is **never** returned in responses — always destructured out before sending

### `req.user` type
```typescript
// Available after jwtCheck middleware
req.user // → { id: number; email: string; tenantId: string }
```

## Adding a New Resource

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
npm run db:migrate:dev -- --name add_widgets
```

### 3. Create model (`src/models/widget.ts`)
```typescript
import { prisma } from '../lib/prisma';

async function findByUser(userId: number) {
  return prisma.widget.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
}

async function create(data: { name: string; userId: number; tenantId: string }) {
  return prisma.widget.create({ data });
}

export default { findByUser, create };
```

### 4. Create API handler (`src/api/widget.ts`)
```typescript
import { Request, Response } from 'express';
import Widget from '../models/widget';

async function getWidgets(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    return res.status(200).json(await Widget.findByUser(req.user.id));
  } catch (error) {
    console.error('Error fetching widgets:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export default { getWidgets };
```

### 5. Create router (`src/routes/widget.ts`)
```typescript
import { Router } from 'express';
import middleware from '../middleware';
import widgetApi from '../api/widget';

const router = Router();
router.get('/', middleware.jwtCheck, widgetApi.getWidgets);
export default router;
```

### 6. Register in `src/index.ts`
```typescript
import widgetRoutes from './routes/widget';
app.use('/api/widgets', widgetRoutes);
```

## Error Handling

- `4xx` errors: return early with `return res.status(4xx).json({ message })`
- `5xx` errors: wrap DB calls in try/catch → `return res.status(500).json({ message: 'Internal server error' })`
- Global error handler in `src/index.ts` catches unhandled errors (last middleware)
- Never expose stack traces or Prisma error details to clients

## Code Conventions

- `config/index.ts` is the only place `process.env` is accessed — use `config.*` everywhere else
- `src/lib/prisma.ts` is the only place the Prisma client is instantiated — import from there
- `routes/` only maps URLs to handlers and applies middleware — no logic
- `api/` only handles request/response — calls models for data
- `models/` only wraps Prisma queries — no business logic
- All route handlers are `async` and typed as `Promise<any>` (Express 5 handles async errors)

## ECS Fargate Deployment Notes

- **Migrations run automatically on container start** — the Dockerfile CMD runs `npx prisma migrate deploy` before starting the server. This is idempotent and safe.
- `DATABASE_URL` should point to your shared RDS PostgreSQL instance
- `PORT` defaults to `3000` — ECS task definition should map this accordingly
- Health check: `GET /health` → `{ status: "ok" }` (no DB dependency, instant response)
- If you are not using the Dockerfile (e.g., running `npm start` directly), you must run `npm run db:migrate` manually before starting the server for the first time.
