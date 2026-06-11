import { createFileRoute, useNavigate, Link, Outlet } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { AppShell } from '@/components/common/AppShell';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

// Layout route for everything under /posts (list, detail, edit). Child routes
// render into <Outlet />.
function PostsLayout(): React.ReactElement {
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
      <Outlet />
    </AppShell>
  );
}

export const Route = createFileRoute('/_authenticated/posts')({
  component: PostsLayout,
});
