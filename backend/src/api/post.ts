import { Request, Response } from 'express';
import Post from '../models/post';

async function createPost(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { title, content } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const post = await Post.create({ userId: req.user.id, title, content, tenantId: req.user.tenantId });
    return res.status(201).json(post);
  } catch (error) {
    console.error('Error creating post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function updatePost(req: Request, res: Response): Promise<any> {
  try {
    const id = Number(req.params.id);
    const { title, content } = req.body;

    if (!title) return res.status(400).json({ message: 'Title is required' });

    const post = await Post.update(id, { title, content });
    return res.status(200).json(post);
  } catch (error) {
    console.error('Error updating post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function deletePost(req: Request, res: Response): Promise<any> {
  try {
    const id = Number(req.params.id);
    await Post.deleteOne(id);
    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

async function getPosts(req: Request, res: Response): Promise<any> {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const posts = await Post.findByUser(req.user.id);
    return res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export default { createPost, updatePost, deletePost, getPosts };
