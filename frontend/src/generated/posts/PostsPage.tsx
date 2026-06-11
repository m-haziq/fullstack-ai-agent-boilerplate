// GENERATED reference page — see ../README.md.
// Golden example: a standard list + create + delete screen built ENTIRELY from
// Orval-generated hooks (@/api/generated) and the shared UI primitives.
// There is NO hand-written API client or custom React Query hook here — the
// generated `useListPosts` / `useCreatePost` / `useDeletePost` are the only path.
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Trash2, Plus, Eye } from 'lucide-react';
import {
  useListPosts,
  useCreatePost,
  useDeletePost,
  getListPostsQueryKey,
} from '@/api/generated/posts/posts';
import type { Post } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTableShell, type DataTableColumn } from '@/components/common/DataTableShell';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FormShell } from '@/components/common/FormShell';
import { toast } from '@/components/ui/sonner';
import type { FunctionComponent } from '@/common/types';

const postSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
});
type PostForm = z.infer<typeof postSchema>;

export const PostsPage = (): FunctionComponent => {
  const queryClient = useQueryClient();
  const invalidate = (): Promise<void> =>
    queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });

  const { data: posts, isLoading, error, refetch } = useListPosts();
  const createPost = useCreatePost();
  const deletePost = useDeletePost();

  const [pendingDelete, setPendingDelete] = React.useState<Post | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PostForm>({ resolver: zodResolver(postSchema) });

  const onCreate = handleSubmit(async (values) => {
    await createPost.mutateAsync({ data: values });
    await invalidate();
    reset({ title: '', content: '' });
    toast.success('Post created');
  });

  const confirmDelete = async (): Promise<void> => {
    if (!pendingDelete) return;
    await deletePost.mutateAsync({ id: pendingDelete.id });
    await invalidate();
    setPendingDelete(null);
    toast.success('Post deleted');
  };

  const columns: Array<DataTableColumn<Post>> = [
    {
      header: 'Title',
      cell: (p) => (
        <Link to="/posts/$id" params={{ id: String(p.id) }} className="font-medium hover:underline">
          {p.title}
        </Link>
      ),
    },
    { header: 'Content', cell: (p) => <span className="text-muted-foreground">{p.content ?? '—'}</span> },
    {
      header: '',
      className: 'w-24 text-right',
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" aria-label="View" asChild>
            <Link to="/posts/$id" params={{ id: String(p.id) }}>
              <Eye />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setPendingDelete(p)}>
            <Trash2 className="text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Posts" description="Reference CRUD resource powered by generated hooks." />

      <FormShell
        title="New post"
        onSubmit={onCreate}
        submitLabel="Create post"
        isSubmitting={isSubmitting || createPost.isPending}
        error={createPost.error?.message ?? null}
      >
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input id="title" placeholder="My first post" {...register('title')} />
          {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="content">Content</Label>
          <Textarea id="content" placeholder="Optional content…" {...register('content')} />
        </div>
      </FormShell>

      <DataTableShell
        columns={columns}
        data={posts}
        rowKey={(p) => p.id}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        emptyTitle="No posts yet"
        emptyDescription="Create your first post using the form above."
        emptyAction={
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <Plus className="size-4" /> Add a post
          </span>
        }
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete post?"
        description={pendingDelete ? `“${pendingDelete.title}” will be permanently removed.` : undefined}
        confirmLabel="Delete"
        destructive
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
};
