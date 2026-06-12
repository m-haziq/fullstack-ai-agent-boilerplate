import express, { Express, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import authRoutes from './routes/auth';
import registerGeneratedRoutes from './generated/registerRoutes';
import config from '../config';
import { prisma } from './lib/prisma';

// Seeds a single admin account from ADMIN_EMAIL/ADMIN_PASSWORD on startup so a
// generated app is usable immediately. Idempotent: upserts by email and never
// downgrades an existing account. No-op when the env vars are unset.
export async function seedAdmin(): Promise<void> {
  const email = config.adminEmail;
  const password = config.adminPassword;
  if (!email || !password) return;
  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: 'admin', status: 'active' },
    create: { email, password: hashedPassword, role: 'admin', status: 'active', tenantId: 'default' },
  });
  console.log(`Seeded admin user: ${email}`);
}

// Builds the Express app WITHOUT starting a listener, so tests (supertest) can
// import it directly. The server is only started when this file is run directly.
export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // STABLE auth foundation (not generated).
  app.use('/api/auth', authRoutes);

  // GENERATED CRUD routers — the only place generated resources are wired in.
  registerGeneratedRoutes(app);

  // Global error handler — must be last.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}

if (require.main === module) {
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
    void seedAdmin().catch((err) => console.error('Admin seed failed:', err));
  });
}

export default createApp;
