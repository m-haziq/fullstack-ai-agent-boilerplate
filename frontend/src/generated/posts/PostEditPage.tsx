// GENERATED reference page — see ../README.md.
// Golden example: a standard edit screen built ENTIRELY from Orval-generated
// hooks (useGetPost / useUpdatePost). No hand-written API client or custom hook.
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  useGetPost,
  useUpdatePost,
  getListPostsQueryKey,
  getGetPostQueryKey,
} from '@/api/generated/posts/posts';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/common/PageHeader';
import { FormShell } from '@/components/common/FormShell';
import { LoadingState, ErrorState } from '@/components/common/states';
import { toast } from '@/components/ui/sonner';
import type { FunctionComponent } from '@/common/types';

const postSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
});
type PostForm = z.infer<typeof postSchema>;

export const PostEditPage = ({ postId }: { postId: number }): FunctionComponent => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: post, isLoading, error, refetch } = useGetPost(postId);
  const updatePost = useUpdatePost();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PostForm>({ resolver: zodResolver(postSchema) });

  // Prefill the form once the post loads.
  React.useEffect(() => {
    if (post) reset({ title: post.title, content: post.content ?? '' });
  }, [post, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await updatePost.mutateAsync({ id: postId, data: values });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) }),
    ]);
    toast.success('Post updated');
    void navigate({ to: '/posts/$id', params: { id: String(postId) } });
  });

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
      <PageHeader title="Edit post" description={`Post #${post.id}`} />

      <FormShell
        onSubmit={onSubmit}
        submitLabel="Save changes"
        isSubmitting={isSubmitting || updatePost.isPending}
        onCancel={() => void navigate({ to: '/posts/$id', params: { id: String(postId) } })}
        error={updatePost.error?.message ?? null}
      >
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" {...register('title')} />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="content">Content</Label>
          <Textarea id="content" placeholder="Optional content…" {...register('content')} />
        </div>
      </FormShell>
    </div>
  );
};
