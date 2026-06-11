import { useNavigate, Link } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { FunctionComponent } from '@/common/types';

export const Dashboard = (): FunctionComponent => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    void navigate({ to: '/login' });
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card px-6 py-3 flex items-center justify-between">
        <span className="font-semibold text-card-foreground">Dashboard</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user?.email}</span>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back{user?.email ? `, ${user.email}` : ''}
          </h1>
          <p className="text-muted-foreground mt-1">
            You are authenticated. Start building your app here.
          </p>
          <Button asChild className="mt-4">
            <Link to="/posts">View the Posts example →</Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Get started</CardTitle>
              <CardDescription>Add your first feature</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Create a new route in{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">
                  src/routes/_authenticated/
                </code>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>API ready</CardTitle>
              <CardDescription>Backend is connected</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Use{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">apiClient</code>
                {' '}to call{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">/api/*</code>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Database ready</CardTitle>
              <CardDescription>Prisma + PostgreSQL</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Add models to{' '}
                <code className="text-xs bg-muted px-1 py-0.5 rounded">
                  prisma/schema.prisma
                </code>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};
