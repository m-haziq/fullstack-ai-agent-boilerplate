import { createFileRoute, redirect } from '@tanstack/react-router';
import { Login } from '../pages/Login';
import { useAuthStore } from '../store/authStore';

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    // Redirect already-authenticated users to dashboard
    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated()) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: Login,
});
