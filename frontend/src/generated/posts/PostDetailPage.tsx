// GENERATED reference page — see ../README.md.
// Golden example: a standard detail screen built ENTIRELY from Orval-generated
// hooks (useGetPost / useDeletePost). No hand-written API client or custom hook.
import * as React from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import {
  useGetPost,
  useDeletePost,
  getListPostsQueryKey,
} from '@/api/generated/posts/posts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState, ErrorState } from '@/components/common/states';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/ui/sonner';
import type { FunctionComponent } from '@/common/types';

export const PostDetailPage = ({ postId }: { postId: number }): FunctionComponent => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: post, isLoading, error, refetch } = useGetPost(postId);
  const deletePost = useDeletePost();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const onDelete = async (): Promise<void> => {
    await deletePost.mutateAsync({ id: postId });
    await queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
    toast.success('Post deleted');
    void navigate({ to: '/posts' });
  };

  if (isLoading) return <LoadingState label="Loading post…" />;
  if (error || !post) {
    return (
      <ErrorState
        title="Post not found"
        message={error?.message ?? 'This post does not exist or you do not have access to it.'}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={post.title}
        description={`Post #${post.id}`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/posts/$id/edit" params={{ id: String(post.id) }}>
                <Pencil /> Edit
              </Link>
            </Button>
            <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
              <Trash2 /> Delete
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Content</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {post.content ?? 'No content.'}
          </p>
        </CardContent>
      </Card>

      <Button variant="ghost" asChild>
        <Link to="/posts">
          <ArrowLeft /> Back to posts
        </Link>
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete post?"
        description={`“${post.title}” will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => void onDelete()}
      />
    </div>
  );
};
