import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import registerGeneratedRoutes from './generated/registerRoutes';
import config from '../config';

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
  });
}

export default createApp;
