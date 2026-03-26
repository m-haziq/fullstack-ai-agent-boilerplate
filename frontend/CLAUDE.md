# Frontend — React + Vite

React 19 SPA with TypeScript, file-based routing, server state management, Tailwind CSS v4, and shadcn/ui components.

## Commands

```bash
pnpm run dev          # dev server at http://localhost:3001
pnpm run build        # type-check + production build → dist/
pnpm run preview      # preview production build locally
pnpm run lint         # ESLint (0 warnings allowed)
pnpm run lint:fix     # auto-fix lint issues
pnpm run format       # Prettier format
pnpm run test:unit    # Vitest unit tests
pnpm run test:e2e     # Playwright E2E tests
```

## Environment Variables (`frontend/.env`)

```
VITE_APP_ENVIRONMENT=development
VITE_API_URL=http://localhost:3000
```

Access in code: `import.meta.env.VITE_API_URL`. All frontend env vars must be prefixed `VITE_`.

## Path Alias

`@/` maps to `src/`. Use it everywhere instead of relative paths:

```typescript
import { Button } from '@/components/ui/button';   // ✓
import { Button } from '../../components/ui/button'; // ✗
```

## Directory Structure

```
src/
├── lib/
│   ├── apiClient.ts            ← fetch wrapper; reads auth_token from localStorage
│   └── utils.ts                ← cn() helper for merging Tailwind classes
├── store/
│   └── authStore.ts            ← Zustand auth (explicit localStorage, single source of truth)
├── components/
│   ├── ui/                     ← shadcn/ui components (owned code — edit freely)
│   │   ├── button.tsx          ← Button with variants: default, destructive, outline, secondary, ghost, link
│   │   ├── input.tsx           ← Input field
│   │   ├── label.tsx           ← Form label (Radix UI)
│   │   └── card.tsx            ← Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter
│   ├── layout/                 ← layout wrappers (Navbar, Sidebar…)
│   └── forms/                  ← shared form field compositions
├── routes/                     ← TanStack Router file-based routes (routeTree.gen.ts AUTO-GENERATED)
│   ├── __root.tsx              ← root layout with <Outlet />
│   ├── index.ts                ← "/" redirect → /dashboard or /login
│   ├── login.tsx               ← "/login" public
│   ├── signup.tsx              ← "/signup" public
│   ├── _authenticated.tsx      ← pathless auth-guard layout
│   └── _authenticated/
│       └── dashboard.tsx       ← "/dashboard" protected
├── pages/                      ← page components imported by routes
│   ├── Login.tsx               ← uses Card, Input, Label, Button
│   ├── Signup.tsx              ← uses Card, Input, Label, Button
│   └── Dashboard.tsx           ← uses Card, Button, lucide-react icons
├── features/                   ← feature slices: TanStack Query hooks + local components
├── hooks/                      ← shared custom hooks
├── common/
│   ├── types.ts                ← shared TypeScript types
│   └── utils.ts                ← utility functions (isProduction etc.)
└── styles/
    └── tailwind.css            ← Tailwind v4 import + shadcn CSS variables (light + dark)
```

## Theming (colors + fonts)

**One file controls everything: `src/styles/tailwind.css`**

The `:root` block is the single source of truth for the entire app's visual identity. No other file needs to be touched.

### Change the primary color

Find `--primary` in the `:root` block and change it. Use `oklch(lightness chroma hue)`:

```css
/* Blue */
--primary: oklch(0.5 0.2 240);
--primary-foreground: oklch(0.98 0 0);

/* Green */
--primary: oklch(0.5 0.18 145);
--primary-foreground: oklch(0.98 0 0);

/* Purple */
--primary: oklch(0.5 0.2 270);
--primary-foreground: oklch(0.98 0 0);

/* Indigo (Tailwind indigo-600 equivalent) */
--primary: oklch(0.511 0.262 276.966);
--primary-foreground: oklch(0.98 0 0);
```

Color picker: **https://oklch.com** — pick a color, copy the `oklch(...)` value.

> Also update the corresponding `.dark` block so dark mode looks correct.

### Change the font

1. Update the `@import` URL at the top of `tailwind.css` to the new Google Font
2. Update `--font-sans` in `:root`

```css
/* Example: switching to Geist */
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap');

:root {
  --font-sans: 'Geist', system-ui, sans-serif;
}
```

The `font-family: var(--font-sans)` in `@layer base` applies it globally to `body`. Code blocks use `--font-mono`.

### Change border radius

```css
:root {
  --radius: 0rem;    /* sharp corners */
  --radius: 0.375rem; /* slightly rounded */
  --radius: 0.75rem;  /* more rounded */
  --radius: 1.5rem;   /* pill-style */
}
```

### Enable dark mode

Add `class="dark"` to `<html>` in `index.html` to start in dark mode, or toggle it at runtime:

```typescript
// Toggle dark mode
document.documentElement.classList.toggle('dark');

// Set explicitly
document.documentElement.classList.add('dark');
document.documentElement.classList.remove('dark');
```

### Variable reference

| Variable | Controls |
|---|---|
| `--primary` | Button backgrounds, active states, focus rings |
| `--background` | Page background |
| `--foreground` | Default text color |
| `--card` | Card backgrounds |
| `--muted` | Subtle backgrounds (badges, code blocks) |
| `--muted-foreground` | Secondary/helper text |
| `--destructive` | Error states, delete buttons |
| `--border` | Input borders, dividers |
| `--radius` | Global border radius |
| `--font-sans` | Body font |
| `--font-mono` | Code/pre font |

## shadcn/ui

Components live in `src/components/ui/` — they are **your code**, not a node_modules import. Edit them freely to match your design.

### Adding more shadcn components

```bash
# From the frontend/ directory:
pnpm dlx shadcn@latest add <component>

# Examples:
pnpm dlx shadcn@latest add dialog
pnpm dlx shadcn@latest add dropdown-menu
pnpm dlx shadcn@latest add toast
pnpm dlx shadcn@latest add table
pnpm dlx shadcn@latest add select
pnpm dlx shadcn@latest add badge
```

Components are added to `src/components/ui/` automatically.

### Available components (pre-installed)

| Component | Import | Usage |
|-----------|--------|-------|
| `Button` | `@/components/ui/button` | `<Button variant="outline" size="sm">` |
| `Input` | `@/components/ui/input` | `<Input type="email" placeholder="…" />` |
| `Label` | `@/components/ui/label` | `<Label htmlFor="email">Email</Label>` |
| `Card` | `@/components/ui/card` | `<Card><CardHeader>…</CardHeader></Card>` |

### Button variants

```tsx
<Button>Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Sizes
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><TrashIcon /></Button>

// Loading state
<Button disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</Button>

// As link (asChild pattern)
<Button asChild><Link to="/dashboard">Go</Link></Button>
```

### Card anatomy

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Subtitle / description</CardDescription>
  </CardHeader>
  <CardContent>
    {/* main content */}
  </CardContent>
  <CardFooter>
    {/* actions */}
  </CardFooter>
</Card>
```

### `cn()` utility

Always use `cn()` to merge Tailwind classes:

```tsx
import { cn } from '@/lib/utils';

<div className={cn('base-classes', condition && 'conditional-class', className)} />
```

### Icons (lucide-react)

```tsx
import { LogOut, Plus, Trash2, Settings, ChevronRight } from 'lucide-react';

<Button variant="ghost" size="sm">
  <LogOut />   {/* icon auto-sizes to 16px inside Button */}
  Sign out
</Button>
```

### Dark mode

Dark mode is CSS-class based. Add `dark` to `<html>` to activate:

```typescript
document.documentElement.classList.toggle('dark');
```

All shadcn components respond to `dark:` variants automatically via CSS variables in `tailwind.css`.

## Routing (TanStack Router)

**File-based routing.** `routeTree.gen.ts` is **auto-generated** — never edit it manually. It regenerates when `pnpm run dev` starts.

### Route conventions
| File | URL | Access |
|------|-----|--------|
| `routes/index.ts` | `/` | redirect only |
| `routes/login.tsx` | `/login` | public |
| `routes/signup.tsx` | `/signup` | public |
| `routes/_authenticated.tsx` | (auth guard) | protected |
| `routes/_authenticated/dashboard.tsx` | `/dashboard` | protected |

### Adding a new protected page

1. Create `src/routes/_authenticated/<page>.tsx`
2. Create `src/pages/<Page>.tsx`
3. Run `npm run dev` → router regenerates `routeTree.gen.ts`

```typescript
// src/routes/_authenticated/settings.tsx
import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/pages/Settings';
export const Route = createFileRoute('/_authenticated/settings')({
  component: Settings,
});
```

### Navigation

```typescript
import { useNavigate, Link } from '@tanstack/react-router';
const navigate = useNavigate();
await navigate({ to: '/dashboard' });

// Or use Button + asChild
<Button asChild><Link to="/dashboard">Dashboard</Link></Button>
```

## API Client (`src/lib/apiClient.ts`)

Reads `localStorage.auth_token` and injects it as `Authorization: Bearer` on every request.

```typescript
import { apiClient } from '@/lib/apiClient';

const posts = await apiClient.get<Post[]>('/api/posts');
const post  = await apiClient.post<Post>('/api/posts', { title, content });
const updated = await apiClient.put<Post>(`/api/posts/${id}`, { title });
await apiClient.delete(`/api/posts/${id}`);
```

Throws `ApiError` (from `@/lib/apiClient`) with `.status` and `.message` on non-2xx.

## Auth Store (`src/store/authStore.ts`)

```typescript
import { useAuthStore } from '@/store/authStore';

const { user, login, signup, logout, isAuthenticated } = useAuthStore();

await login(email, password);   // throws ApiError on failure
await signup(email, password);
logout();                        // clears state + localStorage
isAuthenticated();               // boolean
```

`user` shape: `{ id: number; email: string; tenantId: string }`

## Data Fetching (TanStack Query)

Put hooks in `src/features/<entity>/use<Entity>.ts`:

```typescript
// src/features/posts/usePosts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

interface Post { id: number; title: string; content: string | null; }

export const usePosts = () =>
  useQuery({ queryKey: ['posts'], queryFn: () => apiClient.get<Post[]>('/api/posts') });

export const useCreatePost = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; content?: string }) =>
      apiClient.post<Post>('/api/posts', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  });
};
```

## Forms (react-hook-form + zod)

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({ title: z.string().min(1, 'Required') });
type FormData = z.infer<typeof schema>;

const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
  resolver: zodResolver(schema),
});

// In JSX:
<Label htmlFor="title">Title</Label>
<Input id="title" {...register('title')} />
{errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
<Button type="submit" disabled={isSubmitting}>Save</Button>
```

## Key Conventions

- Always import from `@/` — never use relative paths like `../../`
- Route files import from `@/pages/` — no UI code in route files
- Pages own data fetching via hooks from `@/features/`
- Use `cn()` for all dynamic className merging
- Use shadcn components from `@/components/ui/` for all UI — stay consistent
- Zod validates all form inputs
- `ApiError` is the only error type from `apiClient` — catch and show `err.message`
- Icons come from `lucide-react` — not heroicons (heroicons still installed but lucide is preferred)

## i18n

i18next is installed but **do not use it** unless the user's feature explicitly requires multiple languages. For most MVPs, hardcode strings directly in components — no `t()` wrapper, no translation files needed.
