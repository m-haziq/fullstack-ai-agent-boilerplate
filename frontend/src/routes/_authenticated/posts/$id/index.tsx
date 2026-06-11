import { createFileRoute, useParams } from '@tanstack/react-router';
import { PostDetailPage } from '@/generated/posts/PostDetailPage';

function PostDetailRoute(): React.ReactElement {
  const { id } = useParams({ from: '/_authenticated/posts/$id/' });
  return <PostDetailPage postId={Number(id)} />;
}

export const Route = createFileRoute('/_authenticated/posts/$id/')({
  component: PostDetailRoute,
});
