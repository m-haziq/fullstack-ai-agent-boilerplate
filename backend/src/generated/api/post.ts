// GENERATED — do not hand-edit. See ../README.md.
// Request/response handlers for the Post resource. Every handler:
//   - rejects unauthenticated calls (401);
//   - scopes all reads/writes to req.user.id + req.user.tenantId;
//   - returns 404 (never 200/403) for records the caller cannot access,
//     so existence is never leaked across owners or tenants.
// Body/params are validated by the zod schemas in ../validators/post.ts
// (wired up in ../routes/post.ts), so values here are already well-formed.
import { Request, Response } from 'express';
import Post from '../models/post';

async function getPosts(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const posts = await Post.findByUser(req.user.id, req.user.tenantId);
    return res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function getPost(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const id = Number(req.params.id);
    const post = await Post.findOne(id, req.user.id, req.user.tenantId);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    return res.status(200).json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function createPost(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const { title, content } = req.body;
    const post = await Post.create({
      title,
      content,
      userId: req.user.id,
      tenantId: req.user.tenantId,
    });
    return res.status(201).json(post);
  } catch (error) {
    console.error('Error creating post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function updatePost(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const id = Number(req.params.id);
    const { title, content } = req.body;
    const post = await Post.update(id, req.user.id, req.user.tenantId, { title, content });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    return res.status(200).json(post);
  } catch (error) {
    console.error('Error updating post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function deletePost(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const id = Number(req.params.id);
    const deleted = await Post.deleteOne(id, req.user.id, req.user.tenantId);
    if (!deleted) return res.status(404).json({ message: 'Post not found' });
    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export default { getPosts, getPost, createPost, updatePost, deletePost };
