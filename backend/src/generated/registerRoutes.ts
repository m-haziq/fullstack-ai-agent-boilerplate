// GENERATED — do not hand-edit. See ./README.md.
// Central registry of every generated resource router. The external compiler
// overwrites ONLY this file when resources are added/removed, so the stable
// entry point (src/index.ts) never imports individual resource routers.
import type { Express } from 'express';
import postRoutes from './routes/post';

export default function registerGeneratedRoutes(app: Express): void {
  app.use('/api/posts', postRoutes);
}
