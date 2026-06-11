import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { AppShell } from '@/components/common/AppShell';
import { Button } from '@/components/ui/button';
import { PostsPage } from '@/generated/posts/PostsPage';
import { useAuthStore } from '@/store/authStore';

function PostsRoute(): React.ReactElement {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  return (
    <AppShell
      header={
        <>
          <Link to="/dashboard" className="font-semibold">
            Dashboard
          </Link>
          <div className="ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                void navigate({ to: '/login' });
              }}
            >
              <LogOut />
              Sign out
            </Button>
          </div>
        </>
      }
    >
      <PostsPage />
    </AppShell>
  );
}

export const Route = createFileRoute('/_authenticated/posts')({
  component: PostsRoute,
});
