// GENERATED — do not hand-edit. See ../README.md.
// Request validation schemas for the Post resource. The external runner
// regenerates this file from the AppContract.
import { z } from 'zod';

export const createPostBody = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
});

export const updatePostBody = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
});

export const postIdParams = z.object({
  id: z.coerce.number().int().positive(),
});

export default { createPostBody, updatePostBody, postIdParams };
