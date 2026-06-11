import { createFileRoute, useParams } from '@tanstack/react-router';
import { PostEditPage } from '@/generated/posts/PostEditPage';

function PostEditRoute(): React.ReactElement {
  const { id } = useParams({ from: '/_authenticated/posts/$id/edit' });
  return <PostEditPage postId={Number(id)} />;
}

export const Route = createFileRoute('/_authenticated/posts/$id/edit')({
  component: PostEditRoute,
});
