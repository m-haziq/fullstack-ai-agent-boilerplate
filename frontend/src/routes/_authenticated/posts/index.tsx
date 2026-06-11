import { createFileRoute } from '@tanstack/react-router';
import { PostsPage } from '@/generated/posts/PostsPage';

export const Route = createFileRoute('/_authenticated/posts/')({
  component: PostsPage,
});
